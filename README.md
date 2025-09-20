# Gemini Polaroid Image Generator

This project is a web application that allows users to generate unique Polaroid-style images using the **Google Generative AI (Gemini API)**. The app is built with **React**, **Vite**, **Tailwind CSS**, and **TypeScript**.  

## Features

- Upload **two images** via input fields.  
- Sends the images along with a custom prompt to the Gemini API:  

  > "Make this image of two people look like it was taken with a Polaroid camera. There should be no obvious subjects or props. It should look like a random shot captured by chance. The image should appear like a snapshot without any special attention. Include a slight motion blur and light from the camera flash in a dark area that spreads evenly throughout the photo. Don’t distort the face. Change the background behind the two people to a white curtain. The guy should be hugging me."  

- Displays the generated image on the screen.  
- Modern dark-themed UI with **black, white, and gray** colors.  

## Tech Stack

- **React** (with Vite)  
- **TypeScript**  
- **Tailwind CSS**  
- **Google Generative AI (Gemini API)**  

## Usage

1. Clone the repository.  
2. Install dependencies:

```bash
npm install
```

3. Add your Gemini API key to an .env file:

VITE_GEMINI_API_KEY=your_api_key_here

4. Start the development server:
```bash
npm run dev
```