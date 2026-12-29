# EasyChat on Vercel

Extract this folder. Run npx vercel --prod from the folder containing vercel.json, or push the extracted files to a GitHub repository and import it in Vercel. Select Other and leave build and output settings at their defaults. No environment variables are needed for this frontend.

The backend remains at https://easychat-class-hub.willedknack64.chatgpt.site and must stay online. Vercel rewrites forward API requests to that service. Both links share class data. Sign in separately on each domain. Test sign-in and a small upload before distributing your Vercel link. If you see a proxy upload limit, use the direct hosted link for that upload. Never add the private class code to these files.
