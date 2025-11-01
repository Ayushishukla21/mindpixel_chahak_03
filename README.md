ProSite — Functional demo
========================

What's new:
- Improved mobile nav + smooth scrolling
- Dark mode toggle (saved to localStorage)
- Contact form: FormSubmit placeholder + localStorage backup (view messages in Admin page)
- Blog: posts loaded from assets/data/posts.json, open via post.html?id={id}
- Markdown demo: better live renderer + export button
- Portfolio modal working for all items

How to run:
1) Unzip the folder.
2) Serve via a simple HTTP server (recommended):
   - Python: python -m http.server 8000
   - Node: npx http-server -p 8080 (or npm install && npm start)
3) Open http://localhost:8000/ (or port 8080) and test features.
Notes:
- To enable real email sending via FormSubmit, replace the form action in contact.html with your FormSubmit endpoint (https://formsubmit.co/youremail).
- Admin page reads messages from browser localStorage (key: prosite:messages). For demos, use the contact form to create sample messages.
