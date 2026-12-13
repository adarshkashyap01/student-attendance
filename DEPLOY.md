# Hosting (Render.com - free, ek hi link par frontend + backend)

1. Is poore `Student` folder ko GitHub par push karo (node_modules aur .env apne aap ignore hote hain).
2. render.com par account banao -> New + -> Blueprint -> apni GitHub repo chuno.
3. render.yaml apne aap detect hoga -> Apply. 5-10 min mein link mil jaayega (https://student-attendance.onrender.com jaisa).
4. Login: admin@college.edu / Password@123 (deploy ke baad password badal lena).

Note: Free plan par SQLite file restart/redeploy par reset ho jaati hai (demo data wapas aa jaata hai, naya data nahi bachta).
Data permanent chahiye to: Render ka Disk (paid) ya MySQL (DB_TYPE=mysql + DB_HOST/DB_USER/DB_PASS/DB_NAME env vars).
Free service 15 min idle rehne par so jaati hai, pehla load ~30-50 sec leta hai.
