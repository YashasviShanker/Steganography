from flask import Flask, render_template, request, send_file, jsonify
# from stegano import lsb  <-- Removed heavy dependency
import lsb_stegano as lsb # <-- Local lightweight implementation
from PIL import Image
import os
import io

app = Flask(__name__)

# Ensure upload directory exists - though we might handle in-memory
app = Flask(__name__)

# UPLOAD_FOLDER setup removed as we use in-memory processing

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/hide', methods=['POST'])
@app.route('/hide', methods=['POST'])
def hide():
    if 'image' not in request.files or 'message' not in request.form:
        return jsonify({'error': 'Missing image or message'}), 400
    
    image_file = request.files['image']
    message = request.form['message']
    
    if image_file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    try:
        img = Image.open(image_file.stream)
        secret = lsb.hide(img, message)
        
        # Save to a byte stream
        img_io = io.BytesIO()
        secret.save(img_io, 'PNG')
        img_io.seek(0)
        
        return send_file(img_io, mimetype='image/png', as_attachment=True, download_name='secret.png')

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/reveal', methods=['POST'])
def reveal():
    if 'image' not in request.files:
        return jsonify({'error': 'Missing image'}), 400
    
    image_file = request.files['image']
    
    if image_file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    try:
        img = Image.open(image_file.stream)
        clear_message = lsb.reveal(img)
        
        if clear_message is None:
            return jsonify({'message': 'No hidden message found.'})
            
        return jsonify({'message': clear_message})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=False, threaded=True)
