# backend/app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from io import BytesIO
from PIL import Image, ImageEnhance, ImageFilter, ImageOps
import base64
import numpy as np

app = Flask(__name__)
CORS(app, resources={r"*": {"origins": "*"}})

# ---------- helpers ----------
def pil_to_dataurl(img: Image.Image) -> str:
    buf = BytesIO()
    img.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{b64}"

def dataurl_to_pil(dataurl: str) -> Image.Image:
    # Accept either full dataURL or just base64 string
    if dataurl.startswith("data:"):
        header, b64 = dataurl.split(",", 1)
    else:
        b64 = dataurl
    img_bytes = base64.b64decode(b64)
    return Image.open(BytesIO(img_bytes)).convert("RGB")

def blend(img1: Image.Image, img2: Image.Image, alpha: float) -> Image.Image:
    return Image.blend(img1, img2, alpha)


def apply_negative(img: Image.Image, intensity: float):
    inv = ImageOps.invert(img)
    return blend(img, inv, intensity)

def apply_vintage(img: Image.Image, intensity: float):
    low_sat = ImageEnhance.Color(img).enhance(1.0 - 0.6*intensity)
    warm = ImageEnhance.Brightness(low_sat).enhance(1.0 + 0.15*intensity)
    return blend(img, warm, intensity)


def apply_gray(img: Image.Image, intensity: float):
    gray = img.convert("L").convert("RGB")
    return blend(img, gray, intensity)

def adjust_basic(img: Image.Image, bri:float, con:float, blur_r:float, temperature:float, edge_sen:float):
    # brightness
    if bri != 1.0:
        img = ImageEnhance.Brightness(img).enhance(bri)
    # contrast
    if con != 1.0:
        img = ImageEnhance.Contrast(img).enhance(con)
    # blur
    if blur_r and blur_r > 0:
        img = img.filter(ImageFilter.GaussianBlur(radius=blur_r))
    # temperature (approx)
    if temperature and temperature != 5000:
        tnorm = (temperature - 2000) / (7500 - 2000)
        r_mult = 1.0 + (tnorm - 0.5) * 0.6
        b_mult = 1.0 - (tnorm - 0.5) * 0.6
        arr = np.array(img).astype(np.float32)
        arr[...,0] = np.clip(arr[...,0] * r_mult, 0, 255)  # R
        arr[...,2] = np.clip(arr[...,2] * b_mult, 0, 255)  # B
        img = Image.fromarray(arr.astype(np.uint8))
    # edges overlay
    if edge_sen and edge_sen > 0:
        gray = img.convert("L")
        edges = gray.filter(ImageFilter.FIND_EDGES)
        ed_arr = np.array(edges).astype(np.float32)
        th = np.clip(edge_sen, 0, 100)
        scale = np.clip(th/25.0, 0.0, 5.0)
        ed_scaled = np.clip(ed_arr * scale, 0, 255).astype(np.uint8)
        ed_rgb = np.stack([ed_scaled, ed_scaled, ed_scaled], axis=2)
        ed_img = Image.fromarray(ed_rgb)
        mask = Image.fromarray((ed_scaled>10).astype(np.uint8)*255)
        img = Image.composite(img, ed_img, mask)
    return img


def apply_warm(img: Image.Image, intensity: float):
    arr = np.array(img).astype(np.float32)
    arr[..., 0] *= 1.1 + 0.2 * intensity
    arr[..., 2] *= 0.9 - 0.1 * intensity
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    return Image.fromarray(arr)

def apply_cool(img: Image.Image, intensity: float):
    arr = np.array(img).astype(np.float32)
    arr[..., 0] *= 0.9 - 0.1 * intensity
    arr[..., 2] *= 1.1 + 0.2 * intensity
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    return Image.fromarray(arr)


def apply_sharpen(img: Image.Image, intensity: float):
    return img.filter(ImageFilter.UnsharpMask(radius=2, percent=150, threshold=int(3 * intensity)))

def apply_emboss(img: Image.Image, intensity: float):
    emb = img.filter(ImageFilter.EMBOSS)
    return blend(img, emb, intensity)

def apply_pixelate(img: Image.Image, intensity: float):
    factor = int(8 + intensity * 30)
    small = img.resize((img.width // factor, img.height // factor), resample=Image.BILINEAR)
    return small.resize(img.size, Image.NEAREST)

def apply_tint(img: Image.Image, intensity: float):
    tint_color = np.array([255, 200, 150]) * intensity
    arr = np.array(img).astype(np.float32)
    arr = np.clip(arr + tint_color, 0, 255).astype(np.uint8)
    return Image.fromarray(arr)



# ---------- main endpoint ----------
@app.route("/process", methods=["POST"])
def process():
    """
    JSON body: { image: <dataURL>, action: <string>, params: {...} }
      - action "preview" : do adjustments/filters on the provided image and return result (do not save)
      - action "apply"   : same processing but returned image will be used by frontend to commit (backend does not need to store but could save)
      - other actions: transform/crop/transition/filter/adjust as before (preview vs apply controlled by action)
    """
    js = request.get_json(force=True)
    if not js:
        return jsonify({"error":"invalid json"}), 400

    dataurl = js.get("image")
    action = js.get("action")
    params = js.get("params", {})

    if not dataurl or not action:
        return jsonify({"error":"missing image or action"}), 400

    try:
        # Work on a PIL image from provided dataurl (frontend should send original for preview actions)
        img = dataurl_to_pil(dataurl)

        # ---------- ADJUST: used for preview/apply adjustments ----------
        if action in ("preview", "apply") or action == "adjust":
            # support preview/apply semantics: preview calls with image=original and action='preview'
            bri = float(params.get("brightness", 1.0))
            con = float(params.get("contrast", 1.0))
            blur_r = float(params.get("blur", 0.0))
            temp = float(params.get("temperature", 5000))
            edge_sen = float(params.get("edge", 0.0))
            img = adjust_basic(img, bri, con, blur_r, temp, edge_sen)

            # if there is a filter param, apply that too
            f = params.get("filter_type")
            fint = float(params.get("filter_intensity", 100))/100.0
            if f:
                if f == "negative": img = apply_negative(img, fint)
                elif f == "vintage": img = apply_vintage(img, fint)
                elif f == "gray": img = apply_gray(img, fint)
                elif f == "warm": img = apply_warm(img, fint)
                elif f == "cool": img = apply_cool(img, fint)
                elif f == "sharpen": img = apply_sharpen(img, fint)
                elif f == "emboss": img = apply_emboss(img, fint)
                elif f == "pixelate": img = apply_pixelate(img, fint)
                elif f == "tint": img = apply_tint(img, fint)
            out = pil_to_dataurl(img)
            return jsonify({"image": out})


        # ---------- TRANSFORMS ----------
        if action == "transform":
            t = params.get("type")
            if t == "rotate_90": img = img.rotate(90, expand=True)
            elif t == "rotate_180": img = img.rotate(180, expand=True)
            elif t == "flip_h": img = img.transpose(Image.FLIP_LEFT_RIGHT)
            elif t == "flip_v": img = img.transpose(Image.FLIP_TOP_BOTTOM)
            return jsonify({"image": pil_to_dataurl(img)})

        # ---------- CROP ----------
        if action == "crop":
            x = int(params.get("x", 0))
            y = int(params.get("y", 0))
            w = int(params.get("w", 1))
            h = int(params.get("h", 1))
            x = max(0, min(x, img.width - 1))
            y = max(0, min(y, img.height - 1))
            w = max(1, min(w, img.width - x))
            h = max(1, min(h, img.height - y))
            img = img.crop((x, y, x + w, y + h))
            return jsonify({"image": pil_to_dataurl(img)})

        # ---------- TRANSITION ----------
        if action == "transition":
            orig = params.get("original")
            t = float(params.get("t", 50))/100.0
            if orig:
                orig_img = dataurl_to_pil(orig)
                img = blend(orig_img, img, t)
            return jsonify({"image": pil_to_dataurl(img)})

        return jsonify({"error":"unknown action"}), 400

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5001)
