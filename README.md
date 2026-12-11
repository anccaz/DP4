# Shopping Hub
An online shopping website designed with usability, simplicity, and accessibility in mind. Shopping Hub aims to make online shopping more intuitive, transparent, and trustworthy for users of all ages and technical abilities, including older adults who might otherwise feel excluded from using such technology.

The application focuses on reducing unnecessary complexity, simplifying product browsing and comparison, and helping users make informed purchasing decisions with confidence.

## Application Features
- Product search, category browsing, filtering, and sorting
- Collapsible comparison dock and side-by-side product comparison
- Highlighted product differences, price savings, and rating advantages
- Product-specific questions and answers from previous buyers
- Product customization, including size, color, and quantity selection
- Shopping cart with quantity adjustment and item removal
- Local pickup and online delivery checkout options
- Order history, delivery tracking, and order cancellation
- Return method selection and printable return slips
- Adjustable text size and notification preferences

## Accessing the Application
Shopping Hub is available at: https://shopping-hub-ivory-iota.vercel.app/

The application is designed for desktop web browsers and was tested on Windows 11.

No additional software installation is required when accessing the hosted website. The installation instructions below are intended for running the project locally.

## Using Shopping Hub

- **Browsing Products:** Search for products using the search bar, category navigation ribbon, or homepage category cards. Use filters and sorting options to narrow results.
- **Comparing Products:** Select two products using the Add to Compare buttons. Open the comparison page to review prices, ratings, and product specifications side by side.
- **Asking Questions:** Select Ask Previous Buyers on a product details page to view existing questions and answers or submit a new question.
- **Making Purchases:** Select the desired product options and quantity, add the product to the cart, and proceed to checkout. Choose an available delivery or pickup method and review the order before confirming.
- **Managing Orders:** Navigate to My Orders to view purchase history, check delivery and return statuses, track deliveries, or cancel eligible orders.
- **Returning Products:** Select an eligible order, choose a return method, and follow the instructions provided with the printable return slip.
- **Adjusting Preferences:** Navigate to Settings to customize text size, notification preferences, and personalized product recommendations.

## Local Development Requirements
### Before getting started, install:
- Node.js: Version 24 LTS recommended (download from nodejs.org)
- npm: Included with Node.js
- Git: For cloning the repository and managing branches

### Verify your installation in terminal:
```bash
node --version
```
```bash
npm --version
```

### Important:
Older Node.js versions may cause dependency installation or Vite startup errors. 

If you have multiple Node.js installations, make sure your terminal is using a supported version.

## Getting Started
### 1. Clone the repository
```bash
git clone https://github.com/anccaz/DP4.git
```
```bash
cd DP4
```
### 2. Install dependencies
```bash
npm install
```
### 3. Start the development server
```bash
npm run dev
```
If the two previous commands are successful, you should be given a local URL displayed in the terminal which you can open to view the site.

## Project Structure
### Folder Guidelines
- assets/
  - Product images and interface graphics
- components/
  - Reusable interface elements, such as the header and product cards
- pages/
  - Individual screens, such as Product Browsing, Comparison, Orders, etc.
- data/
  - Shared data that multiple features use, such as the product catalog
- styles/
  - Shared styles to maintain a consistent appearance
- utils/
  - Shared utility functions
- App.jsx
  - Coordinates navigation and shared application state

## Git Workflow
Each team member has their own development branch.
1. Switch to your branch before making changes.
2. Bring in the latest changes from main when needed.
3. Make and test your changes locally.
4. Commit your completed work.
5. Push your branch to GitHub.
6. Open a pull request when your changes are ready to merge into main.

*Avoid committing directly to main without coordinating with the team.*

## Known Limitations
- The application uses sample product, store, customer review, and order data for demonstration purposes.
- Product availability, pickup locations, delivery tracking, and order processing are simulated.
- No actual payments are collected or purchases processed.
- Return slips are generated for demonstration purposes. Actual shipping labels, carrier pickups, and refunds are not processed.
- Questions submitted to previous buyers are simulated and do not receive real-time responses.
- Application data is stored locally in the browser rather than in a shared backend database.
