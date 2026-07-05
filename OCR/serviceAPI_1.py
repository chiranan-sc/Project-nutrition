# OCR\serviceAPI_1.py

from flask import Flask, request, jsonify
from PIL import Image
import easyocr
import numpy as np
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # This will enable CORS for all routes

# Initialize the reader with Thai language support
reader = easyocr.Reader(['en', 'th'])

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

        # Perform OCR with easyocr, returning detailed results
        result = reader.readtext(image_np)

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