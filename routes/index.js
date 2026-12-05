var express = require('express');
var router = express.Router();
var mongoose = require('mongoose');
const passport = require('passport');
var DB = require('../config/db');

var Bug = require('../models/bug');
var User = require('../models/user');

//get login page
router.get('/login', (req, res, next) => {
    if(!req.user){
        res.render('auth/login', {
            title: 'Login',
            message: req.flash('loginMessage'),
            username: req.user ? req.user.username:''
        })
    }
    else{
        return res.redirect('/');
    }
});

//authenticating and logging in user
router.post('/login', (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if(err){
            return next(err);
        }
        if(!user){
            req.flash('loginMessage', 'AuthenticationError');
            return res.redirect('/login');
        }
        req.login(user, (err) => {
            if(err){
            return next(err);
            }
            return res.redirect('/');
        })
    })(req, res, next)
})

//get register page
router.get('/register', (req, res, next) => {
    if(!req.user){
        res.render('auth/register', {
            title: 'Register',
            message: req.flash('registerMessage'),
            username: req.user ? req.user.username:''
        })
    }
    else{
        return res.redirect('/');
    }
});

//register user
router.post('/register', async(req, res, next) => {
    try{
        let newUser = new User({
        username: req.body.username,
        //password: req.body.password,
        email: req.body.email
        })
        await User.register(newUser, req.body.password);
        req.flash('registerMessage', 'Registration Successful');
        return res.redirect('/login');
    }
    catch(err){
        console.log('Error inserting new user: ', err);
        if(err.name == 'UserExistError'){
            req.flash('registerMessage', 'User already exists');
        }
        else{
            req.flash('registerMessage', 'Registration Error');
        }
        return res.redirect('auth/register')
    }
})

//read all database items and render home page
router.get('/', async(req, res, next) => {
    try{
        const allBugs = await Bug.find();
        res.render('index', {
            title: 'Home',
            allBugs: allBugs
        });
    }
    catch(err){
        console.error(err);
        res.render('error', {
            error: 'Error on server',
            title: 'Error'
        });
    }
});

//get add page
router.get('/bugs/add', async(req, res, next) => {
    try{
        res.render('bugs/add', {
            title: 'Add',
        });
    }
    catch(err){
        console.error(err);
        res.render('error', {title: 'Error', error: 'Error on server'});
    }
});

//create new database item
router.post('/bugs/add', async(req, res, next) => {
    try{
        let newBug = Bug({
            "appName": req.body.appName,
            "severity": req.body.severity,
            "title": req.body.title,
            "description": req.body.description
        });

        Bug.create(newBug).then(() => {res.redirect('/')});
    }
    catch(err){
        console.error(err);
        res.render('error', {
            error: 'Error on server',
            title: 'Error'
        });
    }
});

//get edit page
router.get('/bugs/edit/:id', async(req, res, next) => {
    try{
        const id = req.params.id;
        const bugEdit = await Bug.findById(id);
        res.render('bugs/edit', {
            title: 'Edit',
            Bug: bugEdit
        });
    }
    catch(err){
        console.error(err);
        next(err);
    }
})

//update edited item
router.post('/bugs/edit/:id', async(req, res, next) => {
    try{
        let id = req.params.id;
        let bugUpdated = Bug({
            "_id": id,
            "appName": req.body.appName,
            "severity": req.body.severity,
            "title": req.body.title,
            "description": req.body.description
        })

        Bug.findByIdAndUpdate(id, bugUpdated).then(() => {res.redirect('/')})
    }
    catch(err){
        console.error(err);
        res.render('error', {
            error: 'Error on server',
            title: 'Error'
        });
    }
})

//Delete item
router.get('/bugs/delete/:id', async(req, res, next) => {
    try{
        let id = req.params.id;
        Bug.deleteOne({_id:id}).then(() => {res.redirect('/')});
    }
    catch(err){
        console.error(err);
        res.render('error', {
            error: 'Error on server',
            title: 'Error'
        });
    }
})

module.exports = router;
