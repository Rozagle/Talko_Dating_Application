import { useState, useRef } from "react";
import Cropper from "react-easy-crop";
import { Camera, X, ZoomIn, Crop, CheckCircle } from "lucide-react"; 
import toast from "react-hot-toast";

const readFile = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result), false);
    reader.readAsDataURL(file);
  });
};

const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (error) => reject(error));
    image.setAttribute("crossOrigin", "anonymous");
    image.src = url;
  });

async function getCroppedImgBase64(imageSrc, pixelCrop) {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  ctx.drawImage(
    image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height,
    0, 0, pixelCrop.width, pixelCrop.height
  );
return canvas.toDataURL("image/jpeg", 0.7);
}


export const ProfilePhotoUpload = ({ currentPhoto, userName, onPhotoChange }) => {
  const fileInputRef = useRef(null);
  
  const [imageToCrop, setImageToCrop] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  

  const onFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (!file.type.startsWith("image/")) {
          toast.error("Please select an image file.");
          return;
      }
      let imageDataUrl = await readFile(file);
      setImageToCrop(imageDataUrl);
      e.target.value = null; 
    }
  };

  const handleCropSave = async () => {
    try {
      const croppedImageBase64 = await getCroppedImgBase64(imageToCrop, croppedAreaPixels);
      onPhotoChange(croppedImageBase64);
      setImageToCrop(null);
    } catch (e) {
      console.error(e);
      toast.error("Failed to crop image.");
    }
  };

  return (
    <>
      <div className="text-center relative z-10">
        <input type="file" accept="image/*" ref={fileInputRef} onChange={onFileChange} className="hidden" />
        <div 
          className="relative inline-block group cursor-pointer"
          onClick={() => fileInputRef.current.click()} 
        >
          <div className="w-40 h-40 rounded-full border-4 border-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.15)] overflow-hidden mx-auto bg-gray-50 relative z-10 group-hover:border-[#1D9BF0] transition-colors duration-300">
            <img 
              src={currentPhoto || "https://avatar.iran.liara.run/public"} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              alt="Profile" 
            />
          </div>
          <div className="absolute bottom-1 right-1 bg-[#1D9BF0] p-3 rounded-full text-white shadow-lg hover:bg-[#1A8CD8] transition-all z-20 group-hover:scale-110 border-2 border-white">
            <Camera size={20} strokeWidth={2.5} />
          </div>
        </div>
        <h2 className="mt-5 text-2xl font-black text-black tracking-tight">{userName || "User"}</h2>
      </div>

      {imageToCrop && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-0 md:p-4 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white md:rounded-[2rem] w-full h-full md:h-auto md:max-w-4xl overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-300">
            
            <div className="p-5 md:p-6 border-b border-gray-100 flex justify-between items-center bg-white relative z-10">
              <div className="flex items-center gap-3">
                  <div className="bg-[#1D9BF0]/10 p-2.5 rounded-full text-[#1D9BF0]">
                    <Crop size={22} strokeWidth={2.5} />
                  </div>
                  <div>
                      <h3 className="text-xl font-black text-black leading-none">Adjust Photo</h3>
                      <p className="text-[13px] text-gray-500 font-medium mt-1">Drag to position and pinch to zoom.</p>
                  </div>
              </div>
              <button onClick={() => setImageToCrop(null)} className="p-2.5 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors group">
                <X size={20} className="text-gray-500 group-hover:text-black transition-colors" strokeWidth={2.5} />
              </button>
            </div>
            
            <div className="relative w-full flex-1 min-h-[50vh] bg-[#0F1419]">
              <Cropper
                image={imageToCrop}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onCropComplete={(croppedArea, croppedAreaPixels) => setCroppedAreaPixels(croppedAreaPixels)}
                onZoomChange={setZoom}
                style={{
                  containerStyle: { width: '100%', height: '100%' },
                  cropAreaStyle: { border: '3px solid rgba(29, 155, 240, 0.8)', boxShadow: '0 0 0 9999em rgba(0, 0, 0, 0.8)' }
                }}
              />
            </div>
            
            <div className="p-5 md:p-6 bg-white relative z-10 border-t border-gray-100 flex flex-col md:flex-row items-center gap-5 pb-8 md:pb-6">
              <div className="flex items-center gap-4 w-full md:w-auto flex-1">
                <ZoomIn size={20} className="text-gray-400" />
                <input 
                  type="range" min={1} max={3} step={0.01} value={zoom} 
                  onChange={(e) => setZoom(e.target.value)} 
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1D9BF0]"
                />
              </div>
              
              <button onClick={handleCropSave} className="w-full md:w-auto bg-[#1D9BF0] text-white font-bold py-3.5 px-8 rounded-full hover:bg-[#1A8CD8] transition-all shadow-[0_4px_15px_rgba(29,155,240,0.3)] active:scale-95 uppercase tracking-widest text-[13px] flex items-center justify-center gap-2">
                <CheckCircle size={18} strokeWidth={2.5} className="text-white" /> Apply Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};