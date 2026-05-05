import express from 'express'
import passport from 'passport'
import User from '../models/User.js'
import Article from '../models/Article.js'
import UserAnalysis from '../models/UserAnalysis.js'
const router = express.Router()


// we returns all articles in the database
router.get('/', passport.authenticate('jwt', { session: false }),async (req, res) => {
  try {
    const articles = await Article.find()
    return res.status(200).json({ articles })
  } catch (err) {
    return res.status(500).json({
      message: 'Error fetching articles',
      error: err.message,
    })
  }
})

router.get('/me', passport.authenticate('jwt', { session: false }), async(req, res) => {
  try{

    const user = await User.findById(req.user._id).populate('savedArticles')
          .populate('submittedArticles')
          .exec()

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      })
    }
    

    return res.status(200).json({
      savedArticles: user.savedArticles,
      submittedArticles: user.submittedArticles,
    })
  } catch(error){
      return res.status(500).json({
          message: 'Error fetching user articles',
          error: error.message,
        })

  }
})

router.post('/save', passport.authenticate('jwt', { session: false }),async(req, res) => {
  
  const { articleId } = req.body

  if (!articleId) {
    return res.status(400).json({
      message: 'article is required',
    })
  }

  const user = await User.findById(req.user._id).populate('savedArticles')
        .populate('submittedArticles')
        .exec()

  if (!user) {
    return res.status(404).json({
      message: 'User not found',
    })
  }

  const alreadySaved = user.savedArticles.some(
    (a) => String(a) === String(articleId)
  )

  if (alreadySaved) {
    return res.status(200).json({
      message: 'Article already saved',
      savedArticles: user.savedArticles,
    })
  }

  user.savedArticles.push(articleId)
  await user.save()
  await user.populate('savedArticles')

  res.status(200).json({
    message: 'Article saved successfully',
    savedArticles: user.savedArticles,
  })
})


// remove a saved article for a user
router.post('/unsave',passport.authenticate('jwt', { session: false }), async(req, res) => {

  const { articleId } = req.body


  if (!articleId) {
    return res.status(400).json({
      message: 'articleId are required',
    })
  }

  const user = await User.findById(req.user._id)

  if (!user) {
    return res.status(404).json({
      message: 'User not found',
    })
  }

  // Filter out the article with the matching id
  user.savedArticles = user.savedArticles.filter(
    (a) => String(a) !== String(articleId)
  )
  await user.save()
  await user.populate('savedArticles')

  res.status(200).json({
    message: 'Article unsaved successfully',
    savedArticles: user.savedArticles,
  })
})


//get an article by id
router.get('/:id', passport.authenticate('jwt', { session: false }),async(req, res) => {
  const article = await Article.findById(req.params.id)

  if (!article) {
    return res.status(404).json({
      error: 'Article not found',
    })
  }

  res.status(200).json({
    message: 'Found article',
    article,
  })
})

// Submit or update user analysis for an article
router.post('/:id/analysis', passport.authenticate('jwt', { session: false }), async(req, res) => {
  try {
    const { biasLabel, biasScore, userEvidenceLines, sentimentLabel, sentimentScore } = req.body
    const articleId = req.params.id
    const userID = req.user._id

    const analysis = await UserAnalysis.findOneAndUpdate(
      { articleId, userID },
      { biasLabel, biasScore, userEvidenceLines, sentimentLabel, sentimentScore, updatedAt: Date.now() },
      { upsert: true, new: true }
    )

    return res.status(200).json({ success: true, analysis })
  } catch (err) {
    return res.status(500).json({ message: 'Error saving analysis', error: err.message })
  }
})

router.get('/:id/analysis/me', passport.authenticate('jwt', { session: false }), async(req, res) => {
  try {
    const analysis = await UserAnalysis.findOne({ 
      articleId: req.params.id,
      userID: req.user._id
    })
    return res.status(200).json({ analysis: analysis || null })
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching analysis', error: err.message })
  }
})

router.get('/:id/analysis', passport.authenticate('jwt', { session: false }), async(req, res) => {
  try {
    const analyses = await UserAnalysis.find({ articleId: req.params.id }).populate('userID', 'name')
    return res.status(200).json({ analyses })
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching analyses', error: err.message })
  }
})

router.delete('/:id', passport.authenticate('jwt', { session: false }), async(req, res) => {
  try {
    const article = await Article.findById(req.params.id)
    if (!article) {
      return res.status(404).json({ message: 'Article not found' })
    }
    if (String(article.submittedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own articles'})
    }
    await Article.findByIdAndDelete(req.params.id)
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { submittedArticles: req.params.id}
    })
    return res.status(200).json({ success: true, message: 'Article deleted'})
  } catch (err) {
    return res.status(500).json({ message: 'Error deleting article', error: err.message })
  }
})

export default router