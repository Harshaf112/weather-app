import React, { useEffect, useState } from "react";
import "./Weather.css";

import search_icon from "../assets/search.png";
import clear_icon from "../assets/clear.png";
import cloud_icon from "../assets/cloud.png";
import rain_icon from "../assets/rain.png";
import snow_icon from "../assets/snow.png";
import drizzle_icon from "../assets/drizzle.png";
import humidity_icon from "../assets/humidity.png";
import wind_icon from "../assets/wind.png";

const Weather = () => {
  const [city, setCity] = useState("London");
  const [weather, setWeather] = useState(null);
  const [weatherHistory, setWeatherHistory] = useState(() => {
    const saved = localStorage.getItem("weatherHistory");
    return saved ? JSON.parse(saved) : [];
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const API_KEY = import.meta.env.VITE_APP_ID;

  const getWeatherIcon = (weatherObj) => {
    if (!weatherObj) return clear_icon;

    const code = weatherObj.WeatherIcon;
    const text = weatherObj.WeatherText.toLowerCase();

    if (text.includes("rain") || code === 12 || code === 18) return rain_icon;
    if (text.includes("drizzle") || code === 11) return drizzle_icon;
    if (text.includes("snow") || code === 19 || code === 22) return snow_icon;
    if (text.includes("cloud") || code === 6 || code === 7) return cloud_icon;

    return clear_icon;
  };

  const search = async (cityName) => {
    setLoading(true);
    setError(null);

    try {
      // Get Location Key
      const locationRes = await fetch(
        `https://dataservice.accuweather.com/locations/v1/cities/search?apikey=${VITE_APP_ID}&q=${cityName}`
      );

      if (!locationRes.ok) throw new Error("Failed to fetch location data");

      const locationData = await locationRes.json();

      if (!locationData.length) {
        setError("City not found. Please enter a valid city name.");
        setWeather(null);
        setLoading(false);
        return;
      }

      const locationKey = locationData[0].Key;

      // Get Current Conditions
      const weatherRes = await fetch(
        `https://dataservice.accuweather.com/currentconditions/v1/${locationKey}?apikey=${VITE_APP_ID}&details=true`
      );

      if (!weatherRes.ok) throw new Error("Failed to fetch weather data");

      const weatherData = await weatherRes.json();

      if (!weatherData || !weatherData.length) {
        setError("Weather data not found. Try again later.");
        setWeather(null);
        setLoading(false);
        return;
      }

      const currentWeather = {
        ...weatherData[0],
        city: cityName,
        timestamp: new Date().toLocaleString(),
      };

      setWeather(currentWeather);

      // Save to history
      const updatedHistory = [currentWeather, ...weatherHistory].slice(0, 5);
      setWeatherHistory(updatedHistory);
      localStorage.setItem("weatherHistory", JSON.stringify(updatedHistory));
    } catch (error) {
      console.error("Error fetching weather:", error);
      setError("Something went wrong. Please try again later.");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search(city);
  }, []);

  return (
    <div className="weather">
      <div className="search-bar">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <img src={search_icon} alt="Search" onClick={() => search(city)} />
      </div>

      {loading && <p>Loading weather...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && weather && (
        <>
          <img src={getWeatherIcon(weather)} alt="Weather Icon" className="weather-icon" />
          <p className="temperature">{weather.Temperature.Metric.Value}°C</p>
          <p className="location">{weather.city}</p>
          <p className="description">{weather.WeatherText}</p>
          <div className="weather-data">
            <div className="col">
              <img src={humidity_icon} alt="Humidity" />
              <div>
                <p>{weather.RelativeHumidity}%</p>
                <span>Humidity</span>
              </div>
            </div>
            <div className="col">
              <img src={wind_icon} alt="Wind" />
              <div>
                <p>{weather.Wind.Speed.Metric.Value} km/h</p>
                <span>Wind Speed</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Weather;

