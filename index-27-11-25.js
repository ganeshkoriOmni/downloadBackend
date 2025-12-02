
const express = require('express');
const path = require('path');
const cors = require("cors");
const fs = require('fs');
const app = express();
const mysql = require('mysql');

const hybrisPath = 'Hybris';
const softwaresPath = 'Softwares';
const documentsPath = 'Documents';
const frontendPath = 'http://localhost:5173';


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
	
let checkLoginCount;
async function registerUser(fname, lname, email, password) {
	const usersData = dbConnect.collection('users');
	const result = await usersData.insertOne({ name: fname +" "+ lname, email: email, password: password });
}
/*async function loginUser(loginEmail, loginPass) {
	const usersData = dbConnect.collection('users');
	const userList = await usersData.find({email: loginEmail, password: loginPass}).toArray();
	checkLoginCount = userList.length;
	console.log('count', checkLoginCount);
	return checkLoginCount;
}*/
async function forgotPassword(loginEmail) {
	const usersData = dbConnect.collection('users');
	const userList = await usersData.find({email: loginEmail}).toArray();
	let checkLoginCount = userList.length;
	console.log('count', checkLoginCount);
	return checkLoginCount;
}
async function changePassword(loginEmail, loginPass) {
	const usersData = dbConnect.collection('users');
	const result = await usersData.updateOne({ password: loginPass }, { $set: { email: loginEmail } });
}

let con = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  database: "omnidocuments",
  insecureAuth: true
});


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
const loginData = [
	{
		email: 'ganesh@co.in',
		password: '1234',
		fname: 'Ganesh',
		lname: 'Kori'
	},
	{
		email: 'test@co.in',
		password: '1234',
		fname: 'Test',
		lname: 'Last'
	}
]

// Express setup
app.use(express.json());
app.use(cors({
    origin: frontendPath // React frontend URL
}));

// Sample route to check if the backend is working
app.get("/", (req, resp) => {

	async function loginUser(loginEmail, loginPass) {
		const usersData = dbConnect.collection('users');
		const userList = await usersData.find({email: loginEmail, password: loginPass}).toArray();
		checkLoginCount = userList.length;
		
		if(checkLoginCount === 1){
			console.log('count SSS', checkLoginCount);
			resp.send("App is working");
		}else {
			resp.send("App is not working");			
		}
	}
	loginUser('sachin@co.in','1234');

	/*const usersData = dbConnect.collection('users');
	const userList = usersData.find({email: 'ganesh@co.in', password: '1234'}).toArray();
	let checkLoginCount = userList.length;*/
	console.log('count---', checkLoginCount);

    
});

// API to register a user
app.post("/register", (req, resp) => {
    //req.body
	registerUser(req.body.fname, req.body.lname, req.body.email, req.body.password).catch(console.dir);
	console.log('fname', req.body.fname);
	console.log('lname', req.body.lname);
	console.log('email', req.body.email);
	console.log('password', req.body.password);
	resp.send(responceData);
});

// API to Login a user
app.post("/login", (req, resp) => {
    //req.body
	let userCheck = false;
	let userData = '';
	
	const usersData = dbConnect.collection('users');
	const userList = usersData.find({}).toArray();
	console.log("Found documents:", userList);
	
	Object.keys(loginData).forEach(key => {
      const emailValue = loginData[key].email;
      const passwordValue = loginData[key].password;
	  if(emailValue == req.body.email && passwordValue == req.body.password){
		  userCheck = true;
		  userData = loginData[key];
		  resp.send(userData);
	  }else {
		  userCheck = false;
	  }
    });
	if(userCheck){
		resp.send(userData);
	}else{
		resp.send(errorData);
	}
});

// API to forgot Password a user
app.post("/forgotPassword", (req, resp) => {
    //req.body
	resp.send(responceData);
});

// API to change Password a user
app.post("/changePassword", (req, resp) => {
    //req.body
	resp.send(responceData);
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
app.listen(5000, () => {
    console.log("App is running on port 5000");
});