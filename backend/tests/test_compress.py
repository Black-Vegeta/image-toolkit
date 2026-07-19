import io
from fastapi.testclient import TestClient
from PIL import Image
from app.main import app

client = TestClient(app)

def test_health_endpoint():
    """Verify that the health check endpoint returns 200 and the expected body."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "message": "Image Toolkit API is running and healthy."
    }

def test_compress_endpoint_success():
    """Test compressing a valid image successfully."""
    # Create a simple red JPEG image in memory
    img = Image.new("RGB", (100, 100), color="red")
    img_byte_arr = io.BytesIO()
    img.save(img_byte_arr, format='JPEG')
    img_bytes = img_byte_arr.getvalue()

    # Send POST request
    files = {"image": ("test.jpg", img_bytes, "image/jpeg")}
    data = {
        "target_size": "10",
        "unit": "KB",
        "quality_mode": "target",
        "keep_aspect_ratio": "true"
    }
    
    response = client.post("/api/v1/image/compress", files=files, data=data)
    
    # Assert successful response and verify custom headers
    assert response.status_code == 200
    assert "X-Original-Size" in response.headers
    assert "X-Compressed-Size" in response.headers
    assert "X-Compression-Ratio" in response.headers
    
    # Verify received content is indeed a JPEG image
    received_img = Image.open(io.BytesIO(response.content))
    assert received_img.format == "JPEG"

def test_compress_invalid_file_type():
    """Test that uploading a non-image file returns a 400 error."""
    files = {"image": ("test.txt", b"not an image content", "text/plain")}
    response = client.post("/api/v1/image/compress", files=files)
    assert response.status_code == 400
    assert "Uploaded file is not a valid image" in response.json()["detail"]
