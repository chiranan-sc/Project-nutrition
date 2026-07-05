# python\OCR\serviceAPI.py
 #เชื่อม database กับ phython ที่หน้านี้

from flask import Flask, request, jsonify
from PIL import Image
import easyocr
import numpy as np
from flask_cors import CORS
import configparser
from pydantic import BaseModel
import pyodbc
import os

app = Flask(__name__)
CORS(app)  # This will enable CORS for all routes

@app.route("/")
def home():
    return "API is running"

config = configparser.ConfigParser()
# config.read('C:/Users/chiranan/Desktop/python/OCR/config.ini')

base_dir = os.path.dirname(os.path.abspath(__file__))
config_path = os.path.join(base_dir, '..', 'config.ini')

config.read(config_path, encoding='utf-8')

print("Using config:", config_path)
print("Sections:", config.sections())

# Configuration parameters
DRIVER = '{ODBC Driver 17 for SQL Server}'
DB_SERVER = config['DATABASE']['Server']
DB_DATABASE = config['DATABASE']['Database']
DB_USERNAME = config['DATABASE']['Username']
DB_PASSWORD = config['DATABASE']['Password']


connection_string = f'DRIVER={DRIVER};SERVER={DB_SERVER};DATABASE={DB_DATABASE};UID={DB_USERNAME};PWD={DB_PASSWORD}'
# print("Connection "+connection_string)
try:
    conn = pyodbc.connect(connection_string, timeout=5)
    print("Connection successful")
    conn.close()
except pyodbc.OperationalError as e:
    print("Connection failed:", e)

# Define the request body structure
class SearchFoodRequest(BaseModel):
    NameFood: str

# Function to connect to SQL Server
def get_db_connection():
    connection_string = f'DRIVER={DRIVER};SERVER={DB_SERVER};DATABASE={DB_DATABASE};UID={DB_USERNAME};PWD={DB_PASSWORD}'
    conn = pyodbc.connect(connection_string)
    return conn


@app.route("/search/food", methods=["POST"])
def search_food():
    # Get the JSON request data
    data = request.get_json()
    name_food = data.get("NameFood", "")

    # Define the query with a parameter placeholder
    query = """
    SELECT [rank], [NameFood], [CalorieFood], [CarbohydrateFood], [ProtinFood],
           [FullFatFood], [SugarFood], [SodiumFood]
    FROM [dbo].[searchfood]
    WHERE [NameFood] LIKE ?
    ORDER BY [NameFood]
    """
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # Execute the query with parameter
        cursor.execute(query, f"%{name_food}%")
        rows = cursor.fetchall()

        # Format the result as a list of dictionaries
        results = [
            {
                 "rank": row[0],
                "NameFood": row[1],
                #"scale": row[2],
                "CalorieFood": row[2],
                "CarbohydrateFood": row[3],
                "ProteinFood": row[4],
                "FullFatFood": row[5],
                "SugarFood": row[6],
                "SodiumFood": row[7],
            }
            for row in rows
        ]

        # Close the connection
        cursor.close()
        conn.close()

        return jsonify({"data": results}), 200

    except Exception as e:
        cursor.close()
        conn.close()
        return jsonify({"error": "Database query failed", "message": str(e)}), 500

# Initialize the reader with Thai language support
reader = easyocr.Reader(['en', 'th'])

import cv2
# def preprocess_image(image_np):
#     # Convert to grayscale
#     gray = cv2.cvtColor(image_np, cv2.COLOR_BGR2GRAY)

#     # Apply noise reduction (e.g., Gaussian blur)
#     blurred = cv2.GaussianBlur(gray, (5, 5), 0)

#     # Enhance contrast (e.g., adaptive thresholding)
#     thresh = cv2.adaptiveThreshold(blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
#                                     cv2.THRESH_BINARY, 11, 2)
#     return thresh 
def correct_skew(image_np):
    gray = cv2.cvtColor(image_np, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 50, 150, apertureSize=3)
    lines = cv2.HoughLinesP(edges, 1, np.pi/180, 100, minLineLength=100, maxLineGap=10)


    angles = []
    for line in lines:
        x1, y1, x2, y2 = line[0]
        angle = np.degrees(np.arctan2(y2 - y1, x2 - x1))
        angles.append(angle)

    median_angle = np.median(angles)

    rows, cols = image_np.shape[:2]
    rotation_matrix = cv2.getRotationMatrix2D((cols/2, rows/2), median_angle, 1)
    rotated_image = cv2.warpAffine(image_np, rotation_matrix, (cols, rows))

    return rotated_image



@app.route('/ocr', methods=['POST'])
def ocr_process():
    # Ensure image is uploaded
    if 'image' not in request.files:
        return jsonify({'status': 'error', 'message': 'No image provided'}), 400

    # Get the image from the request
    image_file = request.files['image']
    
    try:
        # Open the image
        image_data = Image.open(image_file)

        # Convert the image to a NumPy array for easyocr compatibility
        image_np = np.array(image_data)
        # image_np = preprocess_image(image_np) 
        #ปรับขนาดรูปภาพ
        image_np = cv2.resize(image_np, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA) 

        image_np = correct_skew(image_np)
        # Perform OCR with easyocr, returning detailed results
        result = reader.readtext(image_np, rotation_info=[90, 180, 270])

        # Extract recognized text and probabilities (confidence levels)
        extracted_text = ' '.join([res[1] for res in result])
        probabilities = [res[2] for res in result]

        # Calculate average probability (confidence level)
        avg_prob = np.mean(probabilities) if probabilities else 0

        return jsonify({
            'status': 'success',
            'text': extracted_text,
            'avg_prob': f'{avg_prob:.2f}%'
        })

    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)




  