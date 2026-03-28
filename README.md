# AtmosIQ Weather Dashboard 🌤️📊

A dynamic, fully responsive ReactJS web application that integrates seamlessly with the **Open-Meteo API**. This project efficiently fetches and visualizes localized weather conditions, hourly forecasts, and long-term historical meteorological/air quality trends.

---

## 🌟 Key Features

### 📍 Automatic Detection & Smart Dashboard
- Promptly queries your **Browser GPS** on landing to provide automated local weather analytics.
- **Current Weather metrics:** Showcases live Temperature (Current, Min, Max), Relative Humidity, UV Index, Precipitation probabilities, Sun Cycle, and Air Quality Indexes.

### 📈 Interactive Hourly Plotting
- Renders smooth **visualizations for dense hourly data** points (Temperature mapping [toggleable °C / °F], Humidity, Precipitation, PM10/PM2.5 overlapping metrics).
- Built-in horizontal scroll & zoom tools (Recharts Brush) allow easy timeframe isolation.

### 📅 Long-term Historical Trends
- Retrieve deep historical timelines **(up to 2 years / 730 days max)**.
- Features intuitive chart types automatically selected based on the variable's nature:
  - **Temperature**: Multi-line plotting for Mean, Max, and Min.
  - **Precipitation**: Area/Bar charts mapping volume totals per day.
  - **Sun Cycle**: Stepped timeline plots indicating Sunrise/Sunset mapping to standard 24h clock.
  - **Air Quality trends**: Distinct lines tracking daily average accumulations of PM levels.
  - **Wind**: Comprehensive Scatter plots visualizing both Max Wind Speeds and Dominant Orientations.

### 📱 Responsive & Premium UI
- Meticulously designed **Vanilla CSS**.
- Employs sleek dark mode aesthetics, dynamic glassmorphism panels, subtle hover transitions, and accessible text.
- Fluid layouts ensure maximum readability on mobile devices.
- **Micro-animations**: Smooth loading states and shimmering skeletons enhance the overall UX.

---

## 🛠️ Technology Stack
- **Framework**: ReactJS (Bootstrapped via Vite with zero dependency limits).
- **Core HTTP**: Built-in Fetch/Axios.
- **Data Source**: Open-Meteo API (High performance, no API keys necessary).
- **Visualizations**: Recharts (Chosen for inherent customizability, lightweight bundles, and out-of-the-box Brush features that handle dense arrays effortlessly).
- **Utility**: `date-fns` for seamless ISO date-time processing and formatting, `lucide-react` for premium icon aesthetics.

---

## ⏱️ Performance Strategy
Target rendering threshold: **<500ms**
- Uses parallel `Promise.all` fetch logic.
- Implements lightweight customized charts avoiding bulky graph wrappers.
- No heavy centralized store dependency — straightforward React context specifically customized for pure performance.

---

## 🚀 Deployment & Installation

### Option 1: Live Demo
You can directly review and analyze the application here: *(Link will be present here if deployed by a provider like Vercel or Netlify).*
**To automatically host online** (for the submission *plus point*):
1. Create a GitHub repostiory for this code and push the branch.
2. Sign into Vercel or Netlify via GitHub.
3. Import the repository.
4. Framework Preset: **Vite**.
5. Click **Deploy**. Done!

### Option 2: Local Development
Ensure you have `Node.js` installed perfectly and run these commands from your Command Prompt/Terminal perfectly:

```bash
# 1. Clone the repository
git clone <your-repo-link>

# 2. Enter workspace
cd weather-dashboard

# 3. Install dependencies
npm install

# 4. Start local development server
npm run dev
```

Browse the application at the URL displayed (usually `http://localhost:5173/`).

---

## 📂 Project Architecture

```
weather-dashboard/
|-- src/
|   |-- components/       # Standalone reusable widgets
|   |   |-- MetricCard.jsx
|   |   |-- HourlyChart.jsx
|   |-- context/
|   |   |-- LocationContext.jsx  # Global App State (GPS Provider)
|   |-- pages/
|   |   |-- Dashboard.jsx # Page 1 logic
|   |   |-- Historical.jsx # Page 2 logic
|   |-- services/
|   |   |-- api.js        # API Interation Services (Open-Meteo Hooks)
|   |-- App.jsx           # Global Router Wrapper
|   |-- index.css         # Theming engine & variables
|   |-- main.jsx
```
