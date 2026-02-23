# Vehicle Marketplace - React Frontend

Modern, responsive React frontend for the Vehicle Marketplace microservices application.

## 🎨 Features

- **Vehicle Browsing**: Browse all available vehicle listings with search and filters
- **User Authentication**: Register and login with JWT authentication
- **Create Listings**: Sellers can create and manage their vehicle listings
- **Search & Filter**: Advanced search by make, model, year, price, and location
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Real-time Updates**: Connected to backend microservices via REST APIs

## 🛠️ Tech Stack

- **React 18** - UI library
- **Vite** - Fast build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons

## 📦 Installation

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will be available at **http://localhost:3000**

### 3. Build for Production

```bash
npm run build
```

## 🚀 Usage

### Prerequisites

Make sure the backend services are running:

```bash
# From project root
docker-compose up -d
```

Backend services should be available at:
- **Gateway**: http://localhost:8080
- **Identity API**: http://localhost:5001
- **Listings API**: http://localhost:5002

### Using the Application

1. **Register a New Account**
   - Click "Register" in the navigation bar
   - Fill in your details (email, password, full name)
   - You'll be automatically logged in

2. **Browse Listings**
   - Home page shows all available listings
   - Use search filters to narrow down results
   - Click on a listing card to view details

3. **Create Listings** (Requires Seller Role)
   - Click "Sell Car" in the navigation
   - Fill in vehicle details
   - Submit to create your listing

4. **Manage Your Listings**
   - Click "My Listings" to see your vehicles
   - Click on any listing to view/delete it

## 📁 Project Structure

```
frontend/
├── public/              # Static assets
├── src/
│   ├── components/     # Reusable components
│   │   ├── Layout.jsx
│   │   ├── Navbar.jsx
│   │   ├── ListingCard.jsx
│   │   ├── SearchFilters.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/        # React context (Auth)
│   │   └── AuthContext.jsx
│   ├── pages/          # Page components
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── CreateListing.jsx
│   │   ├── ListingDetail.jsx
│   │   └── MyListings.jsx
│   ├── services/       # API services
│   │   └── api.js
│   ├── App.jsx         # Main app component
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## 🔧 Configuration

### API Base URL

Update the API base URL in `src/services/api.js`:

```javascript
const API_BASE_URL = 'http://localhost:8080';
```

### Proxy Configuration

Vite is configured to proxy API requests in development. See `vite.config.js`:

```javascript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true
    }
  }
}
```

## 🎯 Available Scripts

- `npm run dev` - Start development server (port 3000)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🚢 Docker Deployment

Build and run with Docker:

```bash
# Build image
docker build -t vehicle-marketplace-frontend .

# Run container
docker run -p 3000:3000 vehicle-marketplace-frontend
```

Or use docker-compose:

```bash
docker-compose up frontend
```

## 🔐 Authentication Flow

1. User registers/logs in via `/identity/api/auth/register` or `/login`
2. JWT token is stored in localStorage
3. Token is automatically added to all API requests via Axios interceptor
4. Protected routes check authentication before rendering
5. User can logout, which clears the token

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🎨 Styling

Using Tailwind CSS with custom components defined in `src/index.css`:

- `.btn-primary` - Primary button style
- `.btn-secondary` - Secondary button style
- `.input-field` - Form input field
- `.card` - Card container with shadow

## 🐛 Troubleshooting

### CORS Issues

If you encounter CORS errors, ensure the backend CORS policy allows requests from `http://localhost:3000`.

### API Connection

- Verify backend services are running: `docker-compose ps`
- Check API Gateway is accessible: `curl http://localhost:8080`
- Check browser console for network errors

### Authentication Issues

- Clear localStorage: `localStorage.clear()`
- Check JWT token is being sent in request headers
- Verify token is valid (not expired)

## 📝 Future Enhancements

- [ ] Image upload for vehicle listings
- [ ] Advanced filtering (body type, fuel type, etc.)
- [ ] User profiles with contact information
- [ ] Favorites/saved listings
- [ ] Messaging between buyers and sellers
- [ ] Payment integration
- [ ] Reviews and ratings
- [ ] Dark mode support

## 🤝 Contributing

This frontend is part of the Vehicle Marketplace microservices project. Follow the main project contribution guidelines.

## 📄 License

Same as the main project license.
