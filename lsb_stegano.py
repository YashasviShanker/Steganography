from PIL import Image

def __int_to_bin(rgb):
    """Convert an integer tuple to a binary (string) tuple."""
    r, g, b = rgb
    return (f'{r:08b}',
            f'{g:08b}',
            f'{b:08b}')

def __bin_to_int(rgb):
    """Convert a binary (string) tuple to an integer tuple."""
    r, g, b = rgb
    return (int(r, 2),
            int(g, 2),
            int(b, 2))

def __merge_rgb(rgb1, rgb2):
    """Merge two RGB tuples."""
    r1, g1, b1 = rgb1
    r2, g2, b2 = rgb2
    rgb = (r1[:7] + r2[0],
           g1[:7] + r2[1],
           b1[:7] + r2[2])
    return rgb

def hide(image, message):
    """Hide a message in an image."""
    # Ensure image is in RGB
    if image.mode != 'RGB':
        image = image.convert('RGB')
    
    img = image.copy()
    columns, rows = img.size
    pixels = img.load()

    # Append a delimiter to the message to know when to stop
    message += "$t3g0" 
    binary_message = ''.join([f'{ord(char):08b}' for char in message])
    
    if len(binary_message) > columns * rows * 3:
        raise ValueError("Image is too small to hold this message.")

    message_index = 0
    for row in range(rows):
        for col in range(columns):
            if message_index < len(binary_message):
                r, g, b = pixels[col, row]
                
                # Modify LSB of Red
                if message_index < len(binary_message):
                    r_bin = f'{r:08b}'
                    r_bin = r_bin[:-1] + binary_message[message_index]
                    r = int(r_bin, 2)
                    message_index += 1
                
                # Modify LSB of Green
                if message_index < len(binary_message):
                    g_bin = f'{g:08b}'
                    g_bin = g_bin[:-1] + binary_message[message_index]
                    g = int(g_bin, 2)
                    message_index += 1

                # Modify LSB of Blue
                if message_index < len(binary_message):
                    b_bin = f'{b:08b}'
                    b_bin = b_bin[:-1] + binary_message[message_index]
                    b = int(b_bin, 2)
                    message_index += 1
                
                pixels[col, row] = (r, g, b)
            else:
                return img
    return img

def reveal(image):
    """Reveal a message from an image."""
    if image.mode != 'RGB':
        image = image.convert('RGB')
        
    columns, rows = image.size
    pixels = image.load()
    
    binary_data = ""
    for row in range(rows):
        for col in range(columns):
            r, g, b = pixels[col, row]
            
            binary_data += f'{r:08b}'[-1]
            binary_data += f'{g:08b}'[-1]
            binary_data += f'{b:08b}'[-1]

    # Split by 8-bits
    all_bytes = [binary_data[i: i+8] for i in range(0, len(binary_data), 8)]
    
    decoded_message = ""
    for byte in all_bytes:
        decoded_message += chr(int(byte, 2))
        if decoded_message.endswith("$t3g0"):
            return decoded_message[:-5]
            
    # If no delimiter found, return best effort or None
    return None
