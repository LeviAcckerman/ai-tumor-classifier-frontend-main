import os

# Check all possible locations
locations = [
    'model/model.pth',
    'C:/Users/Harikumar/Downloads/model.pth',
    '../model.pth',
    './model.pth',
    'model.pth'
]

print("Searching for model.pth...")
found = False
for location in locations:
    abs_path = os.path.abspath(location)
    exists = os.path.exists(abs_path)
    print(f"{'✓' if exists else '✗'} {abs_path}")
    if exists:
        found = True
        print(f"   Size: {os.path.getsize(abs_path)} bytes")

if not found:
    print("\n❌ Model file not found in any location!")
    print("\nPlease make sure your model.pth file is in one of these locations.")