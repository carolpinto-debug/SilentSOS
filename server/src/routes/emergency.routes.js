
const express=require('express');
const {requireAuth}=require('../middleware/auth');
const {asyncHandler}=require('../middleware/errorHandler');
const c=require('../controllers/emergencyController');
const router=express.Router();
router.use(requireAuth);
router.get('/plans',asyncHandler(c.listPlans));
router.post('/plans',asyncHandler(c.savePlan));
router.delete('/plans/:id',asyncHandler(c.deletePlan));
router.get('/journeys',asyncHandler(c.listJourneys));
router.post('/journeys',asyncHandler(c.createJourney));
router.patch('/journeys/:id',asyncHandler(c.updateJourney));
router.get('/distress-phrases',asyncHandler(c.listPhrases));
router.post('/distress-phrases',asyncHandler(c.savePhrase));
router.post('/distress-phrases/resolve',asyncHandler(c.resolvePhrase));
module.exports=router;
