import express from 'express';
import db from './config/db.js';
import dotenv from 'dotenv';
import itemRoutes from './routes/itemRoutes.js';
import requireApiKey from './middleware/requireApiKey.js';
import categoryRoutes from './routes/categoryRoutes.js';
const port = process.env.PORT || 3000;

const app = express ();
//body parser middleware
app.use(express.json());
app.use(express.urlencoded({extended: false}));
app.use(requireApiKey); // Middleware to check API key

//routes
app.get('/', (req, res) => {
    res.send('API is running...');
});
app.use('/items', itemRoutes); // Adjust the route as needed
app.use('/category', categoryRoutes); // Adjust the route as needed

app.listen(port, () => {
    console.log("server Listening on port " + port);
});




