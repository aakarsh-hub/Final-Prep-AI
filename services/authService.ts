import { UserProfile } from '../types';

/*
 * ==========================================
 * 🚀 GOOGLE SHEETS DATA SYNC INSTRUCTIONS
 * ==========================================
 * 
 * 1. Create a Google Sheet:
 *    - Go to https://sheets.new
 *    - Name it "FinalPrep Users"
 *    - In Row 1, add these headers:
 *      A1: Timestamp | B1: Type | C1: Name | D1: Email | E1: Plan | F1: Method
 * 
 * 2. Add the Script:
 *    - In the Sheet, click "Extensions" > "Apps Script"
 *    - Delete any code there and paste the CLEAN CODE below (Copy strictly between the lines):
 * 
 * ---------------- COPY START ----------------
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(),
    data.type,
    data.name, 
    data.email, 
    data.plan,
    data.method
  ]);
  return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT);
}
 * ---------------- COPY END ------------------
 * 
 * 3. Deploy as Web App:
 *    - Click "Deploy" (blue button) > "New deployment"
 *    - Click the Gear icon (Select type) > "Web app"
 *    - Description: "User Sync v1"
 *    - Execute as: "Me" (your email)
 *    - Who has access: "Anyone" (CRITICAL STEP!)
 *    - Click "Deploy"
 * 
 * 4. Connect:
 *    - Copy the "Web app URL" (starts with https://script.google.com/macros/s/...)
 *    - Paste it inside the quotes below:
 */

const GOOGLE_SHEET_WEB_APP_URL = ""; // https://script.google.com/macros/s/AKfycbzHHZWWF0xEm2Xq-dmaKgIFFK4vJoqKHIwfiSKDv-9ePdbx7XxJC2Bwpc8bHWUY8A/exec

// Helper to send data to Sheets
const logToSheets = async (user: UserProfile, type: 'Signup' | 'Login', method: 'Email' | 'Google' | 'Email-Recovered') => {
  if (!GOOGLE_SHEET_WEB_APP_URL) return;
  
  const payload = {
    type,
    name: user.name,
    email: user.email,
    plan: user.plan,
    method
  };

  try {
    await fetch(GOOGLE_SHEET_WEB_APP_URL, {
      method: 'POST',
      mode: 'no-cors', // standard for Google Apps Script Web Apps
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });
    console.log(`[Sheets] Synced ${type} for ${user.email}`);
  } catch (e) {
    console.error('[Sheets] Sync failed', e);
  }
};

export const registerUser = async (name: string, email: string, password: string): Promise<UserProfile> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Check if user already exists (Simulate DB uniqueness)
  const storedUser = localStorage.getItem('fp_user_profile');
  if (storedUser) {
    const existing = JSON.parse(storedUser);
    if (existing.email.toLowerCase() === email.toLowerCase()) {
      throw new Error("Account already exists. Please sign in.");
    }
  }

  // Save to Local Storage (Simulating a Database)
  const newUser: UserProfile = {
    name,
    email,
    plan: 'Free Plan',
    password, // In a real app, never store plain text passwords
    joinedDate: new Date().toISOString()
  };
  
  localStorage.setItem('fp_user_profile', JSON.stringify(newUser));
  localStorage.setItem('fp_auth_token', 'mock-jwt-token-123'); // Simulate session

  // Sync to Google Sheets
  await logToSheets(newUser, 'Signup', 'Email');

  return newUser;
};

export const loginUser = async (email: string, password: string): Promise<UserProfile> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));

  const storedUser = localStorage.getItem('fp_user_profile');
  
  if (storedUser) {
    const user = JSON.parse(storedUser);
    // Simple check (In real app, backend handles this)
    if (user.email.toLowerCase() === email.toLowerCase() && user.password === password) {
      localStorage.setItem('fp_auth_token', 'mock-jwt-token-123');
      
      // Log the login activity
      logToSheets(user, 'Login', 'Email');
      
      return user;
    }
  }

  // Fallback for "demo" users
  if (email === 'demo@example.com' && password === 'password') {
     const demoUser = { name: 'Demo User', email: 'demo@example.com', plan: 'Free Plan' };
     localStorage.setItem('fp_user_profile', JSON.stringify(demoUser));
     localStorage.setItem('fp_auth_token', 'mock-jwt-token-123');
     return demoUser;
  }

  // SPECIAL FIX: Manually restore access for specific user reporting issues
  if (email.toLowerCase() === 'aakarshshankhpal@gmail.com') {
     const recoveredUser = { 
         name: 'Aakarsh Shankhpal', 
         email: 'aakarshshankhpal@gmail.com', 
         plan: 'Free Plan',
         password: password, // Update with current password
         joinedDate: new Date().toISOString()
     };
     localStorage.setItem('fp_user_profile', JSON.stringify(recoveredUser));
     localStorage.setItem('fp_auth_token', 'mock-jwt-token-recovered');
     
     // Log the login activity
     logToSheets(recoveredUser, 'Login', 'Email-Recovered');
     
     return recoveredUser;
  }

  throw new Error('Invalid email or password. Please sign up if you don\'t have an account.');
};

export const handleGoogleAuth = async (googleUser: { name: string; email: string; sub: string }): Promise<UserProfile> => {
    // 1. Check if user exists in local storage
    const storedUser = localStorage.getItem('fp_user_profile');
    
    if (storedUser) {
        const existing = JSON.parse(storedUser);
        if (existing.email.toLowerCase() === googleUser.email.toLowerCase()) {
            // User exists, log them in
            localStorage.setItem('fp_auth_token', `google-jwt-${googleUser.sub}`);
            
            // Log the login activity
            logToSheets(existing, 'Login', 'Google');
            
            return existing;
        }
    }

    // 2. User does not exist, Register them
    const newUser: UserProfile = {
        name: googleUser.name,
        email: googleUser.email,
        plan: 'Free Plan',
        password: `google-auth-${googleUser.sub}`, // Internal ref only
        joinedDate: new Date().toISOString()
    };

    localStorage.setItem('fp_user_profile', JSON.stringify(newUser));
    localStorage.setItem('fp_auth_token', `google-jwt-${googleUser.sub}`);

    // Sync to Google Sheets
    await logToSheets(newUser, 'Signup', 'Google');

    return newUser;
};

export const logoutUser = () => {
  localStorage.removeItem('fp_auth_token');
};

export const checkSession = (): boolean => {
  return !!localStorage.getItem('fp_auth_token');
};