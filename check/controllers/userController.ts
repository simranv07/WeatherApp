import db from '../config/db.ts';
import axios from "axios";


// CREATE
export const createCity = async (req, res) => {
  try {
    const { cityName } = req.body;

  //******************Currently I do not have any third party api for weather************* */
  
  //     const response = await axios.get(
  //   `https://api.openweathermap.org/data/2.5/weather`,
  //   {
  //     params: {
  //       q: cityName,
  //       appid: API_KEY,
  //       units: "metric",
  //     },
  //   }
  // );

  // const responseData = response.data;
  // await db.query(
  //   `INSERT INTO city (name, country, temperature, forecast, last_updated)
  //    VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
  //    ON CONFLICT (name)
  //    DO UPDATE SET
  //       temperature = EXCLUDED.temperature,
  //       forecast = EXCLUDED.forecast
  //       `,
  //   [cityName, responseData.sys.country, responseData.main.temp]
  // );




const data = await db.query(`SELECT name,temperature from cities WHERE name IN (?)`,[cityName]);
const cities = data[0];

// 1️⃣ Average Temperature
const averageTemperature =
  cities.reduce((sum, city) => sum + city.temperature, 0) / cities.length;

// 2️⃣ Highest Temperature
const highestTemperature = cities.reduce((prev, current) =>
  current.temperature > prev.temperature ? current : prev
);

// 3️⃣ Lowest Temperature
const lowestTemperature = cities.reduce((prev, current) =>
  current.temperature < prev.temperature ? current : prev
);

// 4️⃣ Hot Cities (> 35°C)
const hotCities = cities
  .filter(city => city.temperature > 35)
  .map(city => city.name);

// Final Output
const result = {
  averageTemperature,
  highestTemperature: {
    city: highestTemperature.name,
    temp: highestTemperature.temperature
  },
  lowestTemperature: {
    city: lowestTemperature.name,
    temp: lowestTemperature.temperature
  },
  hotCities
};

console.log(result);
    res.status(201).json({ result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// READ ALL
export const getCityForecast = async (req, res) => {
  try {
    const { name } = req.params; 
    console.log("data fetched successfully");
   const result = await db.query(
    `SELECT * FROM cities WHERE name IN (?)`,
    [name]
  );

  console.log("========>>>>>>>>>>>",result);
  if (!result[0].length) {
    return res.status(404).json({ message: "City not found" });
  }

  const city = result[0];
  // const forecastList = city.forecast|| [];

  const minTemp = Math.min(...city[0].forecast);
  const maxTemp = Math.max(...city[0].forecast);

  const warning =
    city[0].temperature > 35
      ? "Extreme heat warning"
      : null;

    res.json({"data":{
    cityName: city[0].name,
    currentTemperature: city[0].temperature,
    minForecastTemp: minTemp,
    maxForecastTemp: maxTemp,
    warning,}});
  } catch (err) {
    console.log("error",err);
    res.status(500).json({ error: err.message });
  }
};
