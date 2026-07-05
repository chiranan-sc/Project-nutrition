# python\OCR\Ocr.py

import easyocr

# Initialize the reader with Thai language support
reader = easyocr.Reader(['th'])

# Perform OCR on an image containing Thai text
result = reader.readtext('path_to_your_image.png')

# Print the results
for (bbox, text, prob) in result:
    print(f'Detected text: {text} with confidence: {prob}')