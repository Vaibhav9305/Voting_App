const express = require('express');
const router = express.Router();
const User = require('../models/user');
const Candidate = require('../models/candidate');
const { jwtAuthMiddleware, generateToken} = require('../jwt');

const checkAdminRole = async (userid) => {
  try {
    const user = await User.findById(userid);
    if(user.role === 'admin'){
      return true;
    }
  } catch (err) {
      
    return false;
  }
  }

//POST route to add a candidate
router.post('/', jwtAuthMiddleware, async (req, res)=>{
  try {
    if (! await checkAdminRole(req.user.id)) 
      return  res.status(403).json({message: 'User does not has admin role'});
    
    const data = req.body; // Assuming body contains all required fields
    
    //Create a new candidate document using the Mongoose model
    const newCandidate = new Candidate(data);

    //Save the new candidate to the database
    const response = await newCandidate.save();
    console.log('data saved');

    res.status(200).json({response: response});

  } catch(err) {
    console.log(err);
    res.status(500).json({error: 'Internal server error'});
  }
})


//PUT route to update user by ID
router.put('/:candidateId', jwtAuthMiddleware, async (req, res)=>{
  try {
    if (!checkAdminRole(req.user.id)) 
      return  res.status(403).json({message: 'User does not has admin role'});

    const candidateId = req.params.candidateId;       //Extract the candidate ID from the URL parameter
    const updatedCandidateData = req.body;          //Assuming body contains fields to be updated
   
    const response = await Candidate.findByIdAndUpdate(candidateId, updatedCandidateData, {
        new: true,  //Return the updated document
        runValidators: true //Run schema validators on the update
    });
    
    if(!response) {
        return res.status(404).json({error: 'Candidate not found'});
    }
    
    console.log('Candidate data updated');
    res.status(200).json(response);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: 'Internal server error'});
    }
});

router.delete('/:candidateId', jwtAuthMiddleware, async (req, res)=>{
  try {
    if (!checkAdminRole(req.user.id)) 
      return  res.status(403).json({message: 'User does not has admin role'});

    const candidateId = req.params.candidateId; //Extract the candidate ID from the URL parameter
   
    const response = await Candidate.findByIdAndDelete(candidateId);
    
    if(!response) {
        return res.status(404).json({error: 'Candidate not found'});
    }
    
    console.log('Candidate deleted');
    res.status(200).json(response);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: 'Internal server error'});
    }
});

//let's start voting
router.post('/vote/:candidateId', jwtAuthMiddleware, async (req, res)=>{
  //no admin can vote
  //user can only vote once
  
  candidateId = req.params.candidateId;
  userId = req.user.id;

  try {

    //Find the candidate by ID
    const candidate = await Candidate.findById(candidateId);
    if(!candidate){
      return res.status(404).json({error: 'Candidate not found'});
    }
    //Find the user by ID
    const user = await User.findById(userId);
    if(!user){
      return res.status(404).json({error: 'User not found'});
    }
    if(user.isVoted){
      return res.status(400).json({error: 'User has already voted'});
    }
    if(user.role === 'admin'){
      return res.status(403).json({error: 'Admin users cannot vote'});
    }
    
    //Update the candidate document to record the vote
    candidate.votes.push({user: userId});
    candidate.voteCount += 1;
    await candidate.save();

    //Update the user document
    user.isVoted = true;
    await user.save();

    res.status(200).json({message: 'Vote recorded successfully'});

  } catch(err) {
    console.log(err);
    return res.status(500).json({error: 'Internal server error'});
  }

});

//vote count
router.get('/vote/count', async (req, res)=>{
  try {
    //Find all candidates and sort by voteCount in descending order
    const candidate = await Candidate.find().sort({voteCount: 'desc'});

    //Map the candidates to include only name and voteCount
    const voteRecord = candidate.map((data) => {
      return {
        party: data.party,
        count: data.voteCount
      }
    })

    res.status(200).json({voteRecord});

  }catch(err) {
    console.log(err);
    return res.status(500).json({error: 'Internal server error'});
  }
});



module.exports = router;