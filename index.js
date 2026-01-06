
const express = require('express');
const path = require('path');
const cors = require("cors");
const fs = require('fs');
const app = express();
const mysql = require('mysql');
const os = require('os');

const hybrisPath = 'Hybris';
const softwaresPath = 'Softwares';
const documentsPath = 'Documents';
const frontendPath = 'http://localhost:5173';
const frontendPathW3 = 'https://download-omni.w3spaces-preview.com';
const port = 5000;


const { MongoClient, ServerApiVersion } = require('mongodb');
const uri = "mongodb+srv://ganeshkori_db_user:HhM4fV7jkNw6I4S8@documents.gvzbnw4.mongodb.net/?appName=documents";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
client.connect();
const dbConnect = client.db("download");


const responceData = {
	status: 'ok',
	code: '200',
	msg: 'success'
}
const errorData = {
	status: 'error',
	code: '405',
	msg: 'error'
}

// Express setup
app.use(express.json());
app.use(cors({
    origin: frontendPathW3 // React frontend URL
}));

// Sample route to check if the backend is working
app.get("/", (req, resp) => {
const requestHostname = req.headers.host;
  console.log('Host -- ', requestHostname);
	resp.send("App is working");
	console.log('App is working');
    
});

// API to register a user
app.post("/register", (req, resp) => {
	
	async function registerUser(fname, lname, email, password) {
		const usersData = dbConnect.collection('users');
		const userList = await usersData.find({email: email}).toArray();
		const checkLoginCount = userList.length;
		if(checkLoginCount === 0){
			const result = await usersData.insertOne({ name: fname +" "+ lname, email: email, password: password, confirmKey: '11111' });
			resp.send(responceData);
		}else {
			resp.send(errorData);
		}
	}
	registerUser(req.body.fname, req.body.lname, req.body.email, req.body.password).catch(console.dir);
	
});

// API to Login a user
app.post("/login", (req, resp) => {

	async function loginUser(loginEmail, loginPass) {
		const usersData = dbConnect.collection('users');
		const userList = await usersData.find({email: loginEmail, password: loginPass}).toArray();
		const checkLoginCount = userList.length;
		
		if(checkLoginCount === 1){
			console.log('Login : ', userList[0].email);
			resp.send(userList[0]);
		}else {
			resp.send(errorData);			
		}
	}
	loginUser(req.body.email,req.body.password);
	
});

// API to forgot Password a user
app.post("/forgotPassword", (req, resp) => {

	async function forgotPassword(email) {
		const usersData = dbConnect.collection('users');
		const userList = await usersData.find({email: email}).toArray();
		const checkLoginCount = userList.length;
		if(checkLoginCount === 1){
			resp.send(responceData);
		}else {
			resp.send(errorData);
		}
	}
	forgotPassword(req.body.email).catch(console.dir);
	
});

// API to change Password a user
app.post("/changePassword", (req, resp) => {

	async function forgotPassword(email, password) {
		const usersData = dbConnect.collection('users');
		const userList = await usersData.find({email: email}).toArray();
		const checkLoginCount = userList.length;
		if(checkLoginCount === 1){
			const result = await usersData.updateOne({ password: password }, { $set: { email: email } });
			resp.send(responceData);
		}else {
			resp.send(errorData);
		}
	}
	forgotPassword(req.body.email, req.body.password).catch(console.dir);
	
});

//Hybris responce
app.get("/hybris", (req, resp) => {
	const myArray = [];
	try {
		const files = fs.readdirSync(hybrisPath);
		files.forEach(file => {
			console.log(file);
			myArray.push(file);
		});
	} catch (err) {
		console.error('Error reading directory:', err);
	}
    resp.send(myArray);
});

//sofwares responce
app.get("/softwares", (req, resp) => {
	const myArray = [];
	try {
		const files = fs.readdirSync(softwaresPath);
		files.forEach(file => {
			console.log(file);
			myArray.push(file);
		});
	} catch (err) {
		console.error('Error reading directory:', err);
	}
    resp.send(myArray);
});

//documents responce
app.get("/documents", (req, resp) => {
	const myArray = [];
	try {
		const files = fs.readdirSync(documentsPath);
		files.forEach(file => {
			console.log(file);
			myArray.push(file);
		});
	} catch (err) {
		console.error('Error reading directory:', err);
	}
    resp.send(myArray);
});

//Documents Download
app.get("/Documents/:filename", (req, resp) => {
    const filename = req.params.filename;
	const filePath = path.join(__dirname, 'Documents', filename);
	resp.download(filePath, (err) => {
		if (err) {
			console.error('Error downloading file:', err);
			resp.send(errorData);
		}
	});
});
//Hybris Download
app.get("/Hybris/:filename", (req, resp) => {
    const filename = req.params.filename;
	const filePath = path.join(__dirname, 'Hybris', filename);
	resp.download(filePath, (err) => {
		if (err) {
			console.error('Error downloading file:', err);
			resp.send(errorData);
		}
	});
});
//Softwares Download
app.get("/Softwares/:filename", (req, resp) => {
    const filename = req.params.filename;
	const filePath = path.join(__dirname, 'Softwares', filename);
	resp.download(filePath, (err) => {
		if (err) {
			console.error('Error downloading file:', err);
			resp.send(errorData);
		}
	});
});

// Start the server
app.listen(port, () => {
    console.log("App is running on port : " + port);
});