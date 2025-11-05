import React, { useState, useRef, useEffect } from "react";

const API = "http://localhost:5001/process";
import Header from "./components/Header.jsx";
import WorkSpace from "./components/WorkSpace.jsx";
import LeftPanel from "./components/LeftPanel.jsx";
import RightPanel from "./components/RightPanel.jsx";

export default function App() {
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const original = history.length ? history[history.length - 1] : null;
  const [preview, setPreview] = useState(null);

  const [brightness, setBrightness] = useState(1.0);
  const [contrast, setContrast] = useState(1.0);
  const [blur, setBlur] = useState(0);
  const [temperature, setTemperature] = useState(5000);
  const [grayscale, setGrayscale] = useState(0);
  const [edge, setEdge] = useState(0);
  const [filterType, setFilterType] = useState("");
  const [filterIntensity, setFilterIntensity] = useState(60);

  const canvasRef = useRef(null);
  const imgRef = useRef(new Image());
  const [isDragging, setIsDragging] = useState(false);
  const [rect, setRect] = useState(null);
  const [compare, setCompare] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  const pushApplied = (dataurl) => {
    setHistory((h) => [...h, dataurl]);
    setRedoStack([]);
  };

  const changeImage = () => {
    setHistory([]);
    setRedoStack([]);
    setPreview(null);
    setRect(null);
    setCompare(false);
    setBrightness(1.0);
    setContrast(1.0);
    setBlur(0);
    setTemperature(5000);
    setGrayscale(0);
    setEdge(0);
    setFilterType("");
    setFilterIntensity(60);
  };

  useEffect(() => {
    const src = preview || original;
    if (!src) return;
    const img = imgRef.current;
    img.onload = () => {
      const canvas = canvasRef.current;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const maxW = Math.min(1000, window.innerWidth - 420);
      const ratio = img.naturalWidth / img.naturalHeight;
      const dw = Math.min(maxW, img.naturalWidth);
      const dh = Math.round(dw / ratio);
      canvas.style.width = dw + "px";
      canvas.style.height = dh + "px";
      drawCanvas();
    };
    img.src = src;
  }, [preview, original, rect]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const img = imgRef.current;
    if (!img || !img.src) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    if (rect) {
      ctx.strokeStyle = "rgba(0,200,255,0.95)";
      ctx.lineWidth = Math.max(2, Math.round(canvas.width * 0.002));
      ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
    }
  };

  async function callPreview(params = {}) {
    if (!original) return;
    setLoading(true);
    try {
      const body = { image: original, action: "preview", params };
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const js = await res.json();
      if (js.error) throw new Error(js.error);
      setPreview(js.image);
      setLoading(false);
      return js.image;
    } catch (err) {
      setLoading(false);
      console.error("preview error", err);
      return null;
    }
  }

  const schedulePreview = (extra = {}) => {
    if (!original) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const params = {
        brightness,
        contrast,
        blur,
        temperature,
        edge,
        filter_type: filterType || null,
        filter_intensity: filterIntensity,
        ...extra,
      };
      callPreview(params);
    }, 200);
  };

  useEffect(() => {
    schedulePreview();
  }, [brightness, contrast, blur, temperature, edge]); // eslint-disable-line

  useEffect(() => {
    if (!original) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      callPreview({
        brightness,
        contrast,
        blur,
        temperature,
        edge,
        filter_type: "gray",
        filter_intensity: grayscale,
      });
    }, 200);
  }, [grayscale]); // eslint-disable-line

  useEffect(() => {
    if (!original) return;
    if (filterType === "") {
      schedulePreview();
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      callPreview({
        brightness,
        contrast,
        blur,
        temperature,
        edge,
        filter_type: filterType,
        filter_intensity: filterIntensity,
      });
    }, 200);
  }, [filterType, filterIntensity]); // eslint-disable-line

  const handleApply = () => {
    if (!preview) return;
    pushApplied(preview);
    setRect(null);
  };

  const undo = () => {
    setHistory((h) => {
      if (h.length <= 1) return h;
      const last = h[h.length - 1];
      const rest = h.slice(0, h.length - 1);
      setRedoStack((r) => [last, ...r]);
      const newOrig = rest[rest.length - 1] || null;
      setPreview(newOrig);
      return rest;
    });
  };

  const redo = () => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const [first, ...rest] = r;
      setHistory((h) => [...h, first]);
      setPreview(first);
      return rest;
    });
  };

  const applyTransform = async (type) => {
    if (!original) return;
    setLoading(true);
    try {
      const body = { image: original, action: "transform", params: { type } };
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const js = await res.json();
      if (js.error) throw new Error(js.error);
      pushApplied(js.image);
      setPreview(js.image);
      setLoading(false);
    } catch (err) {
      console.error("Transform failed:", err);
      setLoading(false);
    }
  };

  const clientToNatural = (e) => {
    const canvas = canvasRef.current;
    const rectBox = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rectBox.width;
    const scaleY = canvas.height / rectBox.height;
    const x = Math.round((e.clientX - rectBox.left) * scaleX);
    const y = Math.round((e.clientY - rectBox.top) * scaleY);
    return { x, y };
  };

  const onMouseDown = (e) => {
    if (!original) return;
    setIsDragging(true);
    const p = clientToNatural(e);
    setRect({ x: p.x, y: p.y, w: 1, h: 1 });
  };
  const onMouseMove = (e) => {
    if (!isDragging || !rect) return;
    const p = clientToNatural(e);
    const nx = Math.min(p.x, rect.x);
    const ny = Math.min(p.y, rect.y);
    const nw = Math.abs(p.x - rect.x);
    const nh = Math.abs(p.y - rect.y);
    setRect({ x: nx, y: ny, w: nw, h: nh });
    drawCanvas();
  };
  const onMouseUp = () => setIsDragging(false);

  const applyCrop = async () => {
    if (!rect || rect.w < 5 || rect.h < 5) {
      alert("Please draw a valid crop area before applying.");
      return;
    }
    if (!original) return;

    setLoading(true);
    try {
      const body = {
        image: original,
        action: "crop",
        params: { x: rect.x, y: rect.y, w: rect.w, h: rect.h },
      };
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const js = await res.json();
      if (js.error) throw new Error(js.error);

      pushApplied(js.image);
      setPreview(js.image);
      setRect(null);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      alert("Crop failed: " + err.message);
    }
  };

  const download = () => {
    const url = preview || original;
    if (!url) return;
    const link = document.createElement("a");
    link.href = url;
    link.download = "edited.png";
    link.click();
  };

  const handleUpload = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const d = reader.result;
      setHistory([d]);
      setPreview(d);
      setRect(null);
    };
    reader.readAsDataURL(f);
  };

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  return (
    <div className="flex flex-col h-screen bg-gray-100 text-gray-800">
      <Header
        isLoggedIn={isLoggedIn}
        setIsLoggedIn={setIsLoggedIn}
        isSubscribed={isSubscribed}
        setIsSubscribed={setIsSubscribed}
      />

      <main className="flex flex-1 overflow-hidden">
        {/* LEFT PANEL */}
        <LeftPanel
          applyCrop={applyCrop}
          applyTransform={applyTransform}
          brightness={brightness}
          setBrightness={setBrightness}
          contrast={contrast}
          setContrast={setContrast}
          blur={blur}
          setBlur={setBlur}
          temperature={temperature}
          setTemperature={setTemperature}
          edge={edge}
          setEdge={setEdge}
          grayscale={grayscale}
          setGrayscale={setGrayscale}
          schedulePreview={schedulePreview}
          handleApply={handleApply}
          filterType={filterType}
          setFilterType={setFilterType}
          filterIntensity={filterIntensity}
          setFilterIntensity={setFilterIntensity}
          isLoggedIn={isLoggedIn}
          isSubscribed={isSubscribed}
        />

        <WorkSpace
          original={original}
          compare={compare}
          preview={preview}
          canvasRef={canvasRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          loading={loading}
        />

        {/* RIGHT PANEL */}
        <aside className="w-80 bg-white border-l border-gray-200 overflow-y-auto p-4 flex flex-col gap-5 shadow-sm">
          <RightPanel
            handleUpload={handleUpload}
            changeImage={changeImage}
            download={download}
            compare={compare}
            original={original}
            setCompare={setCompare}
            undo={undo}
            history={history}
            redo={redo}
            redoStack={redoStack}
          />

          {/* TRANSFORM PANEL */}
        </aside>
      </main>
    </div>
  );
}
