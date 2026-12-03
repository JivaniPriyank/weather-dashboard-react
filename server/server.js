// The server's front door: this file starts the backend

// 1. Open the safe: read the secrets from .env
require('dotenv').config()

// 2. Bring in the waiter (Express)
const express = require('express')

// 3. Create the server app
const app = express()

// 4. Which door to listen at (from .env, or 3001 as a backup)
const PORT = process.env.PORT || 3001

// The weather website's address and our secret key (stays on the server 🔒)
const BASE_URL = 'https://api.openweathermap.org/data/2.5'
const API_KEY = process.env.WEATHER_API_KEY

// 5. A test page: visit http://localhost:3001 to check the server is alive
app.get('/', (request, response) => {
  response.json({ message: 'The weather server is running 🌤️' })
})

// 6. Health check: is the server OK? (http://localhost:3001/api/health)
app.get('/api/health', (request, response) => {
  response.json({
    status: 'ok',
    time: new Date().toLocaleTimeString(),
  })
})

// 7. NEW: dynamic route: the current weather for ANY city
//    (http://localhost:3001/api/weather/Paris)
app.get('/api/weather/:city', async (request, response) => {
  const city = request.params.city   // the "empty box" from the address

  const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`

  try {
    const apiResponse = await fetch(url)           // ask OpenWeatherMap
    const data = await apiResponse.json()          // open the answer
    response.status(apiResponse.status).json(data) // pass it on to the browser
  } catch (error) {
    // Plan B: OpenWeatherMap couldn't be reached (no internet…)
    response.status(500).json({ message: 'Could not reach the weather service' })
  }
})

// 8. Open the door and wait for orders
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
  console.log('API key loaded:', API_KEY ? 'yes ✅' : 'no ❌')
})