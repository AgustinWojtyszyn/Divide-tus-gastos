# Expense Sharing App

A modern, multilanguage expense sharing web application built with vanilla JavaScript, Node.js, Express, and SQLite. Features include group management, expense tracking with automatic splitting, multi-currency support, and three customizable themes.

## Features

### 🌍 Multilanguage Support
- Full support for English and Spanish
- Easy language switching from the interface
- All UI elements, messages, and content are internationalized

### 💰 Multi-Currency Support
- Support for 25+ world currencies
- Internal currency conversion system
- Currency selector with real-time conversion
- Localized currency formatting

### 👥 Group Management
- Create, edit, view, and delete groups (full CRUD)
- Invite members to groups
- Group-based expense organization
- Member management within groups

### 📊 Expense Management
- Add expenses with description, amount, currency, and responsible member
- Automatic expense splitting among group members
- View detailed expense breakdowns
- Edit and delete expenses
- Filter expenses by group

### 🎨 Visual Customization
- **Light Mode**: Clean and bright interface
- **Dark Mode**: Easy on the eyes in low light
- **Vibrant Mode**: Colorful and energetic design
- Theme switching via buttons in the top-right corner

### 🔧 Technical Features
- Responsive design for all device sizes
- Full keyboard navigation support
- Accessibility compliant (WCAG guidelines)
- Modern, clean UI/UX
- RESTful API architecture
- SQLite database with proper relationships

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite3** - Database
- **CORS** - Cross-origin resource sharing
- **Body-parser** - Request parsing

### Frontend
- **Vanilla JavaScript** - No frameworks, pure JS
- **CSS3** - Modern styling with custom properties
- **HTML5** - Semantic markup
- **Fetch API** - HTTP requests

### Database Schema
- Users table
- Groups table with member relationships
- Expenses table with automatic splitting
- Currencies table with exchange rates

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Setup Instructions

1. **Clone or download the project**
   ```bash
   cd expense-sharing-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Initialize the database**
   The database will be automatically created when you start the server for the first time.

4. **Start the development server**
   ```bash
   npm start
   ```
   
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## Usage

### Getting Started

1. **Create Users**: Start by adding users who will participate in expense sharing
2. **Create Groups**: Create groups and add members to them
3. **Add Expenses**: Add expenses to groups - they will be automatically split among members
4. **View Balances**: Check who owes what in the dashboard and group views

### Navigation

- **Dashboard**: Overview of your groups, expenses, and balances
- **Groups**: Manage your expense sharing groups
- **Expenses**: View and manage all expenses
- **Users**: Manage user accounts

### Keyboard Shortcuts

- `Alt + 1-4`: Navigate between pages
- `Ctrl/Cmd + R`: Refresh current page data
- `Ctrl/Cmd + Shift + T`: Cycle through themes
- `Escape`: Close open modals
- `Ctrl/Cmd + K`: Focus search (when available)

### Language & Currency

- Use the language buttons (EN/ES) in the top-right to switch languages
- Use the currency dropdown to change your preferred currency
- All amounts will be displayed in your selected currency

### Themes

Click the theme buttons in the top-right corner:
- ☀️ Light Mode
- 🌙 Dark Mode  
- 🌈 Vibrant Mode

## API Endpoints

### Groups
- `GET /api/groups` - Get all groups
- `GET /api/groups/:id` - Get group details
- `POST /api/groups` - Create new group
- `PUT /api/groups/:id` - Update group
- `DELETE /api/groups/:id` - Delete group
- `POST /api/groups/:id/members` - Add member to group
- `DELETE /api/groups/:id/members/:userId` - Remove member from group

### Expenses
- `GET /api/expenses/group/:groupId` - Get group expenses
- `GET /api/expenses/:id` - Get expense details
- `POST /api/expenses` - Create new expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/group/:groupId/balance` - Get group balance

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user details
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/:id/balance` - Get user balance
- `GET /api/users/search/:query` - Search users

### Currencies
- `GET /api/currencies` - Get all currencies
- `POST /api/currencies/convert` - Convert between currencies

## Project Structure

```
expense-sharing-app/
├── backend/
│   ├── database/
│   │   ├── db.js              # Database connection
│   │   └── schema.sql         # Database schema
│   ├── routes/
│   │   ├── groups.js          # Group API routes
│   │   ├── expenses.js        # Expense API routes
│   │   └── users.js           # User API routes
│   ├── utils/
│   │   └── currency.js        # Currency conversion utilities
│   └── server.js              # Main server file
├── frontend/
│   ├── css/
│   │   ├── styles.css         # Main styles
│   │   ├── themes.css         # Theme definitions
│   │   └── responsive.css     # Responsive design
│   ├── js/
│   │   ├── api.js             # API client
│   │   ├── i18n.js            # Internationalization
│   │   ├── currency.js        # Currency management
│   │   ├── themes.js          # Theme management
│   │   ├── groups.js          # Groups functionality
│   │   ├── expenses.js        # Expenses functionality
│   │   └── app.js             # Main application
│   ├── locales/
│   │   ├── en.json            # English translations
│   │   └── es.json            # Spanish translations
│   └── index.html             # Main HTML file
├── package.json               # Dependencies and scripts
└── README.md                  # This file
```

## Deployment

### Local Production
```bash
npm start
```

### Docker (Optional)
Create a `Dockerfile`:
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables
The app uses these optional environment variables:
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)

### Reverse Proxy (Nginx)
Example Nginx configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Development

### Adding New Languages
1. Create a new JSON file in `frontend/locales/` (e.g., `fr.json`)
2. Add the language code to `supportedLanguages` in `i18n.js`
3. Add a language button in the HTML

### Adding New Currencies
1. Add currency data to the database schema in `schema.sql`
2. Update the currency conversion rates as needed

### Customizing Themes
1. Add new theme variables in `themes.css`
2. Update the `supportedThemes` array in `themes.js`
3. Add theme button in the HTML

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Accessibility

The application follows WCAG 2.1 guidelines:
- Full keyboard navigation
- Screen reader support
- High contrast mode support
- Focus management
- Semantic HTML structure

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues or questions:
1. Check the browser console for errors
2. Verify all dependencies are installed
3. Ensure the server is running on the correct port
4. Check that the database file has proper permissions

## Future Enhancements

Potential features for future versions:
- User authentication and authorization
- Real-time updates with WebSockets
- Mobile app (React Native/Flutter)
- Advanced reporting and analytics
- Payment integration
- Expense categories and tags
- File attachments for receipts
- Progressive Web App (PWA) features
- Email notifications
- Export to CSV/PDF

---

Built with ❤️ using modern web technologies.
