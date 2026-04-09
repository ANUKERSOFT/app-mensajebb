import React, { useState, useRef, useEffect } from "react";
import "./styles.css";

export default function App() {
  const [step, setStep] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Asegura que el canvas mida exactamente lo que mide la pantalla del móvil
  useEffect(() => {
    setDimensions({ width: window.innerWidth, height: window.innerHeight });
    const handleResize = () =>
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const startExperience = () => {
    setStep(1);

    if (!audioContextRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();

      sourceRef.current = audioContextRef.current.createMediaElementSource(
        audioRef.current
      );
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);

      analyserRef.current.fftSize = 256;
    }

    audioContextRef.current.resume();
    audioRef.current.play();
    drawOscilloscope();
  };

  const drawOscilloscope = () => {
    if (!canvasRef.current || !analyserRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);
      analyserRef.current.getByteTimeDomainData(dataArray);

      // Fondo oscuro
      ctx.fillStyle = "rgb(5, 5, 5)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const turquoiseColor = "rgb(0, 255, 255)";

      // Brillo Neón
      ctx.shadowColor = turquoiseColor;
      ctx.shadowBlur = 15;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      ctx.lineWidth = 3;
      ctx.strokeStyle = turquoiseColor;

      ctx.beginPath();

      const sliceWidth = (canvas.width * 1.0) / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      ctx.shadowBlur = 0;
    };
    draw();
  };

  const handleAudioEnd = () => {
    cancelAnimationFrame(animationFrameRef.current);
    setStep(2);

    // Apaga la TV después de 5 segundos
    setTimeout(() => {
      setStep(3);
    }, 5000);
  };

  return (
    <div className={`app-container ${step === 3 ? "tv-off" : ""}`}>
      {/* CORRECCIÓN: Etiqueta audio sin el crossOrigin */}
      <audio ref={audioRef} src="/mensaje.mp3" onEnded={handleAudioEnd} />

      {step === 0 && (
        <div className="message-container">
          <h1 className="neon-text">HOLA Querida "B"</h1>

          <div className="instructions neon-text">
            <p>
              Antes de empezar, para que esta experiencia funcione
              correctamente:
            </p>
            <ul>
              <li>
                <svg className="icon" viewBox="0 0 24 24">
                  <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
                </svg>
                Desactiva el modo silencio (la pestaña lateral en iPhone).
              </li>
              <li>
                <svg className="icon" viewBox="0 0 24 24">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                </svg>
                Sube el volumen de tu móvil al máximo.
              </li>
              <li className="highlight-headphone">
                <svg className="icon" viewBox="0 0 24 24">
                  <path d="M12 3a9 9 0 0 0-9 9v7c0 1.1.9 2 2 2h3v-8H5v-1c0-3.87 3.13-7 7-7s7 3.13 7 7v1h-3v8h3c1.1 0 2-.9 2-2v-7a9 9 0 0 0-9-9z" />
                </svg>
                <strong>
                  Es explícitamente indispensable usar audífonos para escuchar
                  esto.
                </strong>
              </li>
            </ul>
          </div>

          <button className="start-btn neon-btn" onClick={startExperience}>
            <svg className="icon-btn" viewBox="0 0 24 24">
              <path d="M12 3a9 9 0 0 0-9 9v7c0 1.1.9 2 2 2h3v-8H5v-1c0-3.87 3.13-7 7-7s7 3.13 7 7v1h-3v8h3c1.1 0 2-.9 2-2v-7a9 9 0 0 0-9-9z" />
            </svg>
            Comenzar a escuchar
          </button>
        </div>
      )}

      {step === 1 && (
        <div className="canvas-container">
          <canvas
            ref={canvasRef}
            width={dimensions.width}
            height={dimensions.height}
            style={{ display: "block" }}
          />
        </div>
      )}

      {step === 2 && (
        <div className="message-container fade-in">
          <h1 className="neon-text">Gracias por todo.</h1>
          <p className="neon-text" style={{ fontSize: "1.5rem" }}>
            Hasta siempre.
          </p>
        </div>
      )}
    </div>
  );
}
