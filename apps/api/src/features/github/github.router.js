import { Router } from 'express'
import { authorize } from '../../middleware/authorize.middleware.js'
import { FEATURES } from '@gekko/constants'
import * as githubService from './github.service.js'

export const githubRouter = Router()

githubRouter.get('/repos', authorize(FEATURES.GITHUB_VIEW), async (req, res, next) => {
  try {
    const data = await githubService.listRepos()
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

githubRouter.get('/repos/:repoId', authorize(FEATURES.GITHUB_VIEW), async (req, res, next) => {
  try {
    const data = await githubService.getRepo(req.params.repoId)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

githubRouter.get('/activity/:handle', authorize(FEATURES.GITHUB_VIEW), async (req, res, next) => {
  try {
    const data = await githubService.getActivity(req.params.handle)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})
