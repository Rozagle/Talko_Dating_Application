import { MapContainer, TileLayer, Marker, useMap, Popup } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster'; // YENİ EKLENDİ
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useNavigate } from 'react-router-dom';
import { COUNTRIES } from "../../constants/countries";
import { getCountryCode} from "../../utils/helpers/helpers";


const createCustomIcon = (user) => {
  const profilePic = user.profilePicture || "https://avatar.iran.liara.run/public";
  const countryCode = getCountryCode(user.location);
  
  const flagHtml = countryCode 
    ? `<img src="https://flagcdn.com/w40/${countryCode}.png" class="w-full h-full object-cover" />`
    : ``;

  const heartIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
  
  const checkIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" class="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

  return new L.DivIcon({
    html: `
      <div class="relative w-[70px] h-[70px] group transition-transform duration-300 hover:scale-110 hover:z-[999] cursor-pointer">
        <div class="absolute inset-[6px] rounded-full border-[3px] border-white bg-gray-50 shadow-[0_8px_20px_rgba(0,0,0,0.15)] overflow-hidden z-10 transition-colors group-hover:border-[#1D9BF0]">
           <img src="${profilePic}" class="w-full h-full object-cover" onerror="this.src='https://avatar.iran.liara.run/public'" />
        </div>
        
        <div class="absolute top-0 right-0 w-7 h-7 bg-[#F91880] rounded-full border-2 border-white flex items-center justify-center shadow-sm z-20 transition-transform group-hover:scale-110 group-hover:rotate-12">
          ${heartIconSvg}
        </div>
        
        ${countryCode ? `
        <div class="absolute bottom-1 left-0 w-7 h-7 bg-white rounded-full border-2 border-white overflow-hidden shadow-sm z-20 flex items-center justify-center">
          ${flagHtml}
        </div>` : ''}
        
        <div class="absolute bottom-5 -left-1.5 w-[18px] h-[18px] bg-[#10B981] rounded-full border-2 border-white flex items-center justify-center shadow-sm z-30">
          ${checkIconSvg}
        </div>
      </div>
    `,
    className: "bg-transparent border-none", 
    iconSize: [70, 70], 
    iconAnchor: [35, 70],
    popupAnchor: [0, -70]
  });
};

const createClusterCustomIcon = function (cluster) {
  return L.divIcon({
    html: `<div class="w-12 h-12 bg-[#1D9BF0] text-white rounded-full flex items-center justify-center font-black text-lg border-4 border-white shadow-xl hover:scale-110 transition-transform">
            ${cluster.getChildCount()}
           </div>`,
    className: 'custom-marker-cluster',
    iconSize: L.point(48, 48, true),
  });
};

const worldBounds = [
  [-90, -180],
  [90, 180]
];

const MapExplore = ({ users, currentUserCoords }) => {
  const navigate = useNavigate();
  
  const ChangeView = ({ center }) => {
    const map = useMap();
    if (center) map.setView(center, 4); 
    return null;
  };

  const validUsers = users.filter(user => 
    user.latitude !== undefined && user.longitude !== undefined && !isNaN(user.latitude)
  );

  return (
    <div className="h-full w-full relative z-0 bg-[#e4ebf1] overflow-hidden"> 
      <MapContainer 
        center={currentUserCoords || [41.0082, 28.9784]} 
        zoom={3} 
        minZoom={2.5} 
        maxBounds={worldBounds} 
        maxBoundsViscosity={1.0} 
        scrollWheelZoom={true}
        className="h-full w-full outline-none"
      >
        <ChangeView center={currentUserCoords} />

        <TileLayer
          noWrap={true} 
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        <MarkerClusterGroup
          chunkedLoading
          iconCreateFunction={createClusterCustomIcon}
          maxClusterRadius={60} 
          spiderfyOnMaxZoom={true} 
          showCoverageOnHover={false}
        >
          {validUsers.map((user) => (
            <Marker 
              key={user._id} 
              position={[user.latitude, user.longitude]} 
              icon={createCustomIcon(user)}
              eventHandlers={{
                click: () => {
                  navigate("/explore", { state: { targetUserId: user._id } });
                },
              }}
            >
               <Popup closeButton={false} className="font-sans !m-0 !p-0">
                  <div className="text-center px-3 py-1.5 shadow-sm rounded-xl">
                    <span className="font-bold text-gray-900 tracking-tight text-sm">
                      {user.fullname?.split(" ")[0] || "User"}
                    </span>
                  </div>
               </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
};

export default MapExplore;