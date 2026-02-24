# Cat Coin Wallet

Cat Coin Wallet is a Next.js-based web application providing a sleek, responsive interface for managing your digital assets. It features a modern design built with Tailwind CSS, accessible components from Radix UI, and backend integration powered by Firebase.

## Features

- **Modern Web App**: Built on [Next.js](https://nextjs.org/) using the App Router.
- **Secure Authentication**: Integrated with Firebase for secure user login and registration.
- **Responsive UI**: Styled beautifully with [Tailwind CSS](https://tailwindcss.com/) and [Radix UI](https://www.radix-ui.com/).
- **Dynamic Icons**: Utilizes [Lucide React](https://lucide.dev/) for crisp, scalable vector graphics.

## Tech Stack

- **Framework**: Next.js 15 (React 19)
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI
- **Backend/Auth**: Firebase
- **Form Handling**: React Hook Form & Zod

## Getting Started

### Prerequisites

You need [Node.js](https://nodejs.org/) installed on your machine. We recommend using `pnpm` or `npm`.

### Installation

1. Install dependencies:

   ```bash
   npm install
   # or
   pnpm install
   ```

2. Set up your environment variables based on the `.example.env` file (e.g., Firebase configuration). You will need to create `.env.local` or `.env`.

### Running the Development Server

Start the development server:

```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## Project Structure

- `app/` - Next.js App Router pages and layouts (e.g. Dashboard, Login).
- `components/` - Reusable UI components.
- `lib/` - Utility functions and Firebase/Auth configurations.
- `hooks/` - Custom React hooks.

## How It Works

1. **Authentication:** Users sign in securely using Firebase Authentication.
2. **Dashboard Overview:** Upon login, users land on their dashboard where they can view their Cat Coin balance, account details, and check if they have admin privileges.
3. **Cross-Chain Transfers:** The application features a built-in integration with a backend bridge API (`http://localhost:4000/cat-to-dog`). This acts as an interoperability layer, allowing users to seamlessly send their Cat Coins to Dog Coin users.
4. **Transaction History:** All transfers and their statuses are tracked and can be conveniently viewed in the history tab.
5. **Admin Panel:** Administrative users have access to a dedicated panel to manage users and oversee transfer activities.

## License

This project is private.
