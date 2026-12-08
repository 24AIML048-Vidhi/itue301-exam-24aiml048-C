# MediSlot Clinic Appointment Booking System

## Run the project

1. Extract the ZIP and open the `public` folder in VS Code.
2. Open a terminal in that folder.
3. Install dependencies:

```bash
npm install
```

4. Start the frontend:

```bash
npm run dev
```

5. Open the local URL printed by Vite (normally `http://localhost:5173`).

## Demo mode

This version runs without a backend server. Login accepts any details (or empty fields), and doctors and appointments are stored in the browser's `localStorage`.

- Use **Continue to MediSlot** to enter as a patient.
- Select a doctor, date, time and visit type to book an appointment.
- Open **My Appointments** to view or cancel bookings.
- The same browser keeps demo bookings after refresh.
- To reset demo data, clear this site's local storage in browser developer tools.

This is for practical demonstration only. It does not provide real authentication, server-side persistence, or production security.
