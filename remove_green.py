from PIL import Image
import sys

def remove_green_background(input_path, output_path):
    try:
        img = Image.open(input_path)
        img = img.convert("RGBA")
        datas = img.getdata()

        newData = []
        # Target Green: #00FF00 approximately (0, 255, 0)
        # We need a tolerance because generation might not be exact hex
        for item in datas:
            # Check for green-ish pixels. 
            # Logic: High Green, Low Red/Blue
            if item[1] > 200 and item[0] < 100 and item[2] < 100:
                newData.append((255, 255, 255, 0)) # Transparent
            else:
                newData.append(item)

        img.putdata(newData)
        img.save(output_path, "PNG")
        print(f"Successfully saved to {output_path}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    # Hardcoded paths based on expected workflow
    input_file = "fiat_green_temp.png"
    output_file = "images/fiat600_pixel.png"
    remove_green_background(input_file, output_file)
