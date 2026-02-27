import React, { useEffect, useRef, useState } from 'react';
import './Weather.css';

import Search_icon from '../assets/search.png';
import humidity_icon from '../assets/humidity.png';
import wind_icon from '../assets/wind.png';
import clear_icon from '../assets/clear.png';
import cloud_icon from '../assets/cloud.png';
import drizzle_icon from '../assets/drizzle.png';
import rain_icon from '../assets/rain.png';
import snow_icon from '../assets/snow.png';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

const API_KEY = "1724baa7f609d7d47812ee8f6c4c95d8";

const Weather = () => {
  const inputRef = useRef();
  const [weatherData, setWeatherData] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const allIcons = {
    "01d": clear_icon, "01n": clear_icon,
    "02d": cloud_icon, "02n": cloud_icon,
    "03d": cloud_icon, "03n": cloud_icon,
    "04d": drizzle_icon, "04n": drizzle_icon,
    "09d": wind_icon, "09n": wind_icon,
    "10d": rain_icon, "10n": rain_icon,
    "13d": snow_icon, "13n": snow_icon,
  };

  const MapModal = ({ lat, lng, onClose }) => (
    <div className="map-modal-overlay" onClick={onClose}>
      <div className="map-modal" onClick={e => e.stopPropagation()}>
        <button className="close-map" onClick={onClose}>×</button>
        <h3>City Location</h3>

        <MapContainer
          center={[lat, lng]}
          zoom={12}
          style={{ height: "400px", width: "100%" }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[lat, lng]}>
            <Popup>Selected city 📍</Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );

  const search = async (city) => {
    if (!city) return alert("Enter city");

    setIsLoading(true);
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) return alert(data.message);

      const icon = allIcons[data.weather[0].icon] || clear_icon;

      setWeatherData({
        location: data.name,
        country: data.sys.country,
        temp: Math.floor(data.main.temp),
        humidity: data.main.humidity,
        wind: (data.wind.speed * 3.6).toFixed(1),
        lat: data.coord.lat,
        lon: data.coord.lon,
        icon
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    search("Karnataka"); 
  }, []);

  return (
    <div className='weather'>
      <div className="search-bar">
        <input ref={inputRef} type="text" placeholder='Search city...' />
        <img src={Search_icon} onClick={() => search(inputRef.current.value)} />
      </div>

      {isLoading && <div className="loading">Loading...</div>}

      {weatherData && (
        <>
          <img src={weatherData.icon} className='weather-icon' />
          <p className='temperature'>{weatherData.temp}°C</p>
          <p className='location'>{weatherData.location}, {weatherData.country}</p>

          <p className='coordinates clickable-coords' onClick={() => setShowMap(true)}>
            📍 {weatherData.lat.toFixed(3)}, {weatherData.lon.toFixed(3)}
          </p>

          <div className="weather-data">
            <div className='col'>
              <img src={humidity_icon} />
              <div>
                <p>{weatherData.humidity}%</p>
                <span>Humidity</span>
              </div>
            </div>

            <div className='col'>
              <img src={wind_icon} />
              <div>
                <p>{weatherData.wind} km/h</p>
                <span>Wind Speed</span>
              </div>
            </div>
          </div>

          {showMap && (
            <MapModal
              lat={weatherData.lat}
              lng={weatherData.lon}
              onClose={() => setShowMap(false)}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Weather;