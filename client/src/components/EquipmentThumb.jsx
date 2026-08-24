import { Microscope } from "lucide-react";
import { useState } from "react";

export function EquipmentThumb({ src, alt }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="equipment-thumb">
      {src && !failed ? <img src={src} alt={alt} onError={() => setFailed(true)} /> : <Microscope size={29} strokeWidth={1.5} aria-label={alt} />}
    </div>
  );
}
