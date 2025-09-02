# ML Image Classification Backend (PyTorch)

A Flask-based backend API for image classification using a PyTorch model (.pth format).

## Important: Model Setup

1. **Update Model Architecture**: 
   - Replace the `CustomModel` class in `app.py` with your actual model architecture
   - Update `num_classes` to match your number of classes

2. **Update Preprocessing**:
   - Modify the `get_transform()` function to match your model's preprocessing requirements
   - Adjust image size, normalization values, etc.

3. **Update Class Names**:
   - Replace the `class_names` list in the `/upload` endpoint with your actual class names

4. **Place your model**:
   - Put your trained `model.pth` file in the `model/` folder

## Model Architecture Example

If your model architecture is different, replace the `CustomModel` class:

```python
# Example: Replace with your actual model architecture
class YourModel(nn.Module):
    def __init__(self, num_classes=10):
        super(YourModel, self).__init__()
        # Your actual layers here
        self.conv1 = nn.Conv2d(3, 64, 3)
        self.fc = nn.Linear(64 * 222 * 222, num_classes)  # Adjust dimensions
    
    def forward(self, x):
        x = torch.relu(self.conv1(x))
        x = x.view(x.size(0), -1)
        x = self.fc(x)
        return x