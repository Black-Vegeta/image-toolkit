import io
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import StreamingResponse
from PIL import Image

router = APIRouter()

def convert_to_supported_format(format_str: str) -> str:
    """Normalize format string for Pillow saving."""
    fmt = format_str.upper()
    if fmt in ["JPG", "JPEG"]:
        return "JPEG"
    if fmt == "PNG":
        return "PNG"
    if fmt == "WEBP":
        return "WEBP"
    return "JPEG"  # Default fallback

@router.post("/image/compress")
async def compress_image(
    image: UploadFile = File(...),
    target_size: Optional[float] = Form(None),
    unit: Optional[str] = Form("KB"),
    quality_mode: Optional[str] = Form("target"),  # "target" or "constant"
    quality: Optional[int] = Form(75),            # Used if quality_mode is constant
    width: Optional[int] = Form(None),
    height: Optional[int] = Form(None),
    keep_aspect_ratio: Optional[bool] = Form(True),
    remove_metadata: Optional[bool] = Form(True),
    output_format: Optional[str] = Form(None)
):
    # Validate file type
    content_type = image.content_type
    if not content_type or not content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file is not a valid image.")

    try:
        # Read file into memory
        file_bytes = await image.read()
        original_size = len(file_bytes)
        img = Image.open(io.BytesIO(file_bytes))
    except Exception:
        raise HTTPException(status_code=400, detail="Could not open/parse the image file.")

    # Determine output format
    original_format = img.format or "JPEG"
    target_format = convert_to_supported_format(output_format or original_format)

    # Convert transparent images to RGB if converting to JPEG
    if target_format == "JPEG" and img.mode in ("RGBA", "LA", "P"):
        background = Image.new("RGB", img.size, (255, 255, 255))
        if img.mode == "P":
            img = img.convert("RGBA")
        background.paste(img, mask=img.split()[3] if img.mode == "RGBA" else img.split()[1])
        img = background
    elif img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGB")

    # Resize if width or height is provided
    if width or height:
        orig_w, orig_h = img.size
        new_w, new_h = width, height

        if keep_aspect_ratio:
            if width and not height:
                new_h = int((width / orig_w) * orig_h)
            elif height and not width:
                new_w = int((height / orig_h) * orig_w)
            elif width and height:
                ratio = min(width / orig_w, height / orig_h)
                new_w = int(orig_w * ratio)
                new_h = int(orig_h * ratio)
        else:
            new_w = width or orig_w
            new_h = height or orig_h

        img = img.resize((new_w, new_h), Image.Resampling.LANCZOS)

    # Prepare for compression
    best_data = None
    used_quality = quality or 75

    # If target quality mode is selected and target size is given
    if quality_mode == "target" and target_size is not None:
        mult = 1024 if unit == "KB" else 1024 * 1024
        target_bytes = int(target_size * mult)

        # Binary search for optimal quality parameter (Fast: no optimize=True here)
        low, high = 1, 95
        best_quality = 75
        
        for _ in range(8):
            mid = (low + high) // 2
            buffer = io.BytesIO()
            img.save(buffer, format=target_format, quality=mid)
            size = buffer.tell()
            
            if size <= target_bytes:
                best_quality = mid
                low = mid + 1
            else:
                high = mid - 1

        # Check if quality=1 of original image size met target_bytes
        test_buffer = io.BytesIO()
        img.save(test_buffer, format=target_format, quality=best_quality, optimize=True)
        test_size = test_buffer.tell()
        
        if test_size <= target_bytes:
            best_data = test_buffer.getvalue()
        else:
            # Adaptive Resize: if even quality=1 exceeds the target size, scale down image size
            scale = 0.9
            while scale >= 0.15:
                scaled_w = max(int(img.width * scale), 16)
                scaled_h = max(int(img.height * scale), 16)
                scaled_img = img.resize((scaled_w, scaled_h), Image.Resampling.LANCZOS)
                
                low, high = 1, 95
                temp_best_quality = 75
                for _ in range(8):
                    mid = (low + high) // 2
                    buffer = io.BytesIO()
                    scaled_img.save(buffer, format=target_format, quality=mid)
                    size = buffer.tell()
                    
                    if size <= target_bytes:
                        temp_best_quality = mid
                        low = mid + 1
                    else:
                        high = mid - 1
                
                # Check final size with optimize=True
                final_buffer = io.BytesIO()
                scaled_img.save(final_buffer, format=target_format, quality=temp_best_quality, optimize=True)
                if final_buffer.tell() <= target_bytes:
                    best_data = final_buffer.getvalue()
                    break
                scale -= 0.1

        # Fallback if target size is still impossible to meet: use lowest resolution & quality
        if best_data is None:
            scaled_img = img.resize((max(int(img.width * 0.15), 16), max(int(img.height * 0.15), 16)), Image.Resampling.LANCZOS)
            buffer = io.BytesIO()
            scaled_img.save(buffer, format=target_format, quality=1, optimize=True)
            best_data = buffer.getvalue()

    else:
        # Constant quality mode
        buffer = io.BytesIO()
        img.save(buffer, format=target_format, quality=used_quality, optimize=True)
        best_data = buffer.getvalue()

    compressed_size = len(best_data)
    compression_ratio = round((1 - (compressed_size / original_size)) * 100, 2)

    media_types = {
        "JPEG": "image/jpeg",
        "PNG": "image/png",
        "WEBP": "image/webp"
    }
    
    return StreamingResponse(
        io.BytesIO(best_data),
        media_type=media_types.get(target_format, "image/jpeg"),
        headers={
            "X-Original-Size": str(original_size),
            "X-Compressed-Size": str(compressed_size),
            "X-Compression-Ratio": f"{compression_ratio}%"
        }
    )
