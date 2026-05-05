import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams} from 'react-router-dom'
import './ArticlePage.css'
import { apiRequest } from '../lib/api'

const HIGHLIGHT_META = {
  'affective-manipulation': { label: 'Affective Manipulation' },
  'lexical-distortion': { label: 'Lexical Distortion' },
  'vague-attribution': { label: 'Vague Attribution' },
  'evidentiary-void': { label: 'Evidentiary Void' },
  'speculative-projection': { label: 'Speculative Projection' },
  'binary-forcing': { label: 'Binary Forcing' },
  'reductive-framing': { label: 'Reductive Framing' },
  'ad-hominem-attack': { label: 'Ad Hominem Attack' },
  'false-equivalence': { label: 'False Equivalence' },
  'prescriptive-imperative': { label: 'Prescriptive Imperative' },
}

export default function ArticlePage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const [highlightMode, setHighlightMode] = useState('ai') // ai or user
  const [userAnalysis, setUserAnalysis] = useState(null)
  const [userHighlights, setUserHighlights] = useState([])
  const [selectionPopup, setSelectionPopup] = useState(null)
  const [pendingTag, setPendingTag] = useState({ biasLabel: 'Lexical Distortion', reason: ''})
  const [showAnalysisForm, setShowAnalysisForm] = useState(false)
  const [userBiasLabel, setUserBiasLabel] = useState('Center')
  const [userBiasScore, setUserBiasScore] = useState(0)
  const [userSentimentLabel, setUserSentimentLabel] = useState('Neutral')
  const [userSentimentScore, setUserSentimentScore] = useState(0)
  const [analysisSubmitting, setAnalysisSubmitting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [analysisSaveError, setAnalysisSaveError] = useState(false)
  const [analysisSaved, setAnalysisSaved] = useState(false)

  const handleSaveArticle = async () => {
    try {
      const endpoint = saved
        ? `/articles/unsave`
        : `/articles/save`

      const body = {  articleId: id }
     

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      })

    
      setSaved(!saved)
    } catch (err) {
      console.error(err)
      setError(err.message || 'Could not update saved article')
    }
  }

  const handleTextSelection = () => {
    if (highlightMode !== 'user') return
    const selection = window.getSelection()
    if (!selection || selection.isCollapsed) return
    const selectedText = selection.toString().trim()
    if (!selectedText) return

    const content = article?.content || ''
    const startIndex = content.indexOf(selectedText)
    if (startIndex === -1) return

    const range = selection.getRangeAt(0)
    const rect = range.getBoundingClientRect()

    setSelectionPopup({
      text: selectedText,
      startIndex,
      endIndex: startIndex + selectedText.length,
      x: rect.left + window.scrollX + rect.width / 2,
      y: rect.bottom + window.scrollY + 8,
    })
  }
  const addHighlight = () => {
    if (!selectionPopup) return
    setUserHighlights(prev => [...prev, {
      quote:      selectionPopup.text,
      startIndex: selectionPopup.startIndex,
      endIndex:   selectionPopup.endIndex,
      biasLabel:  pendingTag.biasLabel,
      reason:     pendingTag.reason,
      colorHex:   '#b3d9ff',
    }])
    setSelectionPopup(null)
    setPendingTag({ biasLabel: 'Lexical Distortion', reason: '' })
  }

  const removeHighlight = (index) => {
    setUserHighlights(prev => prev.filter((_, i) => i !== index))
  }

  const handleDeleteArticle = async () => {
    setDeleting(true)
    try {
      await apiRequest(`/articles/${id}`, { method: 'DELETE' })
      navigate(-1)
    } catch (err) {
      console.error('Failed to delete article:', err)
    } finally {
      setDeleting(false)
      setShowDeleteConfirm(false)
    }
  }
  
  const submitAnalysis = async () => {
    setAnalysisSubmitting(true)
    try {
      const data = await apiRequest(`/articles/${id}/analysis`, {
        method: 'POST',
        body: JSON.stringify({
          biasLabel: userBiasLabel,
          biasScore: userBiasScore,
          userEvidenceLines: userHighlights,
          sentimentLabel: userSentimentLabel,
          sentimentScore: userSentimentScore,
        }),
      })
      setUserAnalysis(data.analysis)
      setAnalysisSaved(true)
      setTimeout(() => setAnalysisSaved(false), 3000)
    } catch (err) {
      console.error('Failed to save analysis:', err)
    } finally {
      setAnalysisSubmitting(false)
    }
  }

  useEffect(() => {
    let isMounted = true

    const loadArticle = async () => {
      try {
        const articleData =  await apiRequest(`/articles/${id}`)


        const raw = articleData?.article
        if (!raw) {
          setError('Article not found.')
          return
        }

        const selectedArticle = {
            id: raw._id,
            sourceName: raw.source || "Unknown Source",
            title: raw.title,
            author: raw.author,
            publishDate: raw.publicationDate?.slice(0, 10) || "",
            coverImageUrl:
              raw.thumbnail || `https://picsum.photos/seed/${raw._id}/640/420`,
            content: raw.articleText || "",
            highlights: Array.isArray(raw.evidenceLines)
              ? raw.evidenceLines.map((line) => {
                  const quote = typeof line === 'string'
                    ? line
                    : (line.quote || line.highlight || '')
                  const taxonomyTag = typeof line === 'object' && line.taxonomyTag
                    ? line.taxonomyTag
                    : 'lexical-distortion'

                  return {
                    ...line,
                    quote,
                    highlight: quote,
                    taxonomyTag,
                    taxonomyLabel:
                      (typeof line === 'object' && line.taxonomyLabel) ||
                      HIGHLIGHT_META[taxonomyTag]?.label ||
                      'Lexical Distortion',
                    reason:
                      (typeof line === 'object' && (line.reason || line.description)) ||
                      '',
                  }
                })
              : [],
            analysis: {
              sentiment: {
                label: raw.sentimentLabel || "NEUTRAL",
                score: raw.sentimentScore ?? 0,
              },
              bias: {
                label: raw.biasLabel || "CENTER",
                score: raw.biasScore ?? 0,
              },
            },
        }
        if (!isMounted) return

        setArticle(selectedArticle)

        const data = await apiRequest(`/articles/me`)

        const isSaved = (data.savedArticles || []).some(
          (a) => String(a._id) === String(selectedArticle.id)
        )

        setSaved(isSaved)
        try {
          const analysisData = await apiRequest(`/articles/${id}/analysis/me`)
          if (analysisData.analysis && isMounted) {
            const a = analysisData.analysis
            setUserAnalysis(a)
            setUserHighlights(a.userEvidenceLines || [])
            setUserBiasLabel(a.biasLabel || 'Center')
            setUserBiasScore(a.biasScore ?? 0)
            setUserSentimentLabel(a.sentimentLabel || 'Neutral')
            setUserSentimentScore(a.sentimentScore ?? 0)
          }
        } catch (_) {
          //none yet
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Could not load article details.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadArticle()

    return () => {
      isMounted = false
    }
  }, [id])

  const contentParts = useMemo(() => {
    if (!article) return []

    const content = article.content || ''
    const highlights = Array.isArray(article.highlights)
      ? [...article.highlights].filter(h => h.startIndex != null && h.endIndex != null).sort((a, b) => a.startIndex - b.startIndex)
      : []

    if (highlights.length === 0) {
      return [{ type: 'text', value: content }]
    }

    const parts = []
    let cursor = 0

    highlights.forEach((highlight) => {
      const start = Math.max(0, Math.min(content.length, highlight.startIndex))
      const end = Math.max(start, Math.min(content.length, highlight.endIndex))

      if (start > cursor) {
        parts.push({ type: 'text', value: content.slice(cursor, start) })
      }

      if (end > start) {
        const taxonomyTag = highlight.taxonomyTag || 'lexical-distortion'
        const taxonomyLabel = highlight.taxonomyLabel || HIGHLIGHT_META[taxonomyTag]?.label || 'Lexical Distortion'
        const reason = highlight.reason || highlight.description || ''

        parts.push({
          type: 'highlight',
          value: content.slice(start, end),
          cssClass: `highlight-${taxonomyTag}`,
          taxonomyLabel,
          taxonomyTag,
          description: reason,
        })
      }

      cursor = end
    })

    if (cursor < content.length) {
      parts.push({ type: 'text', value: content.slice(cursor) })
    }

    return parts
  }, [article])

  const userContentParts = useMemo(() => {
    if (!article) return []
    const content = article.content || ''
    const highlights = [...userHighlights]
      .filter(h => h.startIndex != null && h.endIndex != null)
      .sort((a, b) => a.startIndex - b.startIndex)

    if (highlights.length === 0) return [{ type: 'text', value: content }]
    
    const parts = []
    let cursor = 0
    highlights.forEach((h) => {
      const start = Math.max(0, Math.min(content.length, h.startIndex))
      const end = Math.max(start, Math.min(content.length, h.endIndex))
      if (start > cursor) parts.push({ type: 'text', value: content.slice(cursor, start) })
      if (end > start) {
        parts.push({
          type: 'highlight',
          value: content.slice(start, end),
          cssClass: 'highlight-user',
          taxonomyLabel: h.biasLabel || 'User Tag',
          description: h.reason || '',
        })
      }
      cursor = end
    })
    if (cursor < content.length) parts.push({ type: 'text', value: content.slice(cursor) })
    return parts
  }, [article, userHighlights])

  const evidenceList = useMemo(() => {
    if (!Array.isArray(article?.highlights)) return []

    return article.highlights
      .filter((highlight) => highlight.startIndex != null && highlight.endIndex != null)
      .map((highlight) => {
        const taxonomyTag = highlight.taxonomyTag || 'lexical-distortion'
        return {
          ...highlight,
          taxonomyTag,
          taxonomyLabel: highlight.taxonomyLabel || HIGHLIGHT_META[taxonomyTag]?.label || 'Lexical Distortion',
          reason: highlight.reason || highlight.description || 'No explanation provided.',
        }
      })
  }, [article])

  const usedTaxonomyTags = useMemo(() => {
    const seen = new Set(evidenceList.map((item) => item.taxonomyTag))
    return Array.from(seen)
  }, [evidenceList])

  const biasLabelFromScore = (score) => {
    if (score <= -0.5) return 'Far Left'
    if (score < 0) return 'Left'
    if (score === 0) return 'Center'
    if (score < 0.5) return 'Right'
    return 'Far Right'
  }
  const sentimentLabelFromScore = (score) => {
    if (score <= -0.5) return 'Very Negative'
    if (score < 0) return 'Negative'
    if (score === 0) return 'Neutral'
    if (score < 0.5) return 'Positive'
    return 'Very Positive'
  }
  const toSliderPosition = (score) => `${((score + 1) / 2) * 100}%`

  if (loading) {
    return (
      <div className="article-page">
        <button className="back-button" onClick={() => navigate(-1)}>
          ◀ Back
        </button>
        <div className="article-loading">Loading article...</div>
      </div>
    )
  }

  if (error || !article) {
    return (
      <div className="article-page">
        <button className="back-button" onClick={() => navigate(-1)}>
          ◀ Back
        </button>
        <div className="article-error">{error || 'Article not found.'}</div>
      </div>
    )
  }

  return (
    <div className="article-page">
      <button className="back-button" onClick={() => navigate(-1)}>
        ◀ Back
      </button>

      <div className="article-detail">
        <img
          className="article-image"
          src={article.coverImageUrl}
          alt={article.title}
        />

        <div className="article-header">
          <span className="source-name">{article.sourceName}</span>
          <button className="bookmark-btn" onClick={handleSaveArticle}>
            {saved ? '★' : '☆'}
          </button>
        </div>

        <h1 className="article-title">{article.title}</h1>

        <div className="article-meta">
          <span className="author">{article.author}</span>
          <span className="date">{article.publishDate}</span>
        </div>

      <div className="analysis-section">
        <div className="analysis-item">
          <div className="analysis-row-header">
            <span className="analysis-label">Sentiment</span>
            <span className="analysis-value">{article.analysis.sentiment.label}</span>
          </div>
          <div className="analysis-slider">
            <span className="analysis-track" />
            <span className="analysis-marker" style={{ left: toSliderPosition(article.analysis.sentiment.score) }} />
          </div>
        </div>
        <div className="analysis-item">
          <div className="analysis-row-header">
            <span className="analysis-label">Bias</span>
            <span className="analysis-value">{article.analysis.bias.label}</span>
          </div>
          <div className="analysis-slider">
            <span className="analysis-track" />
            <span className="analysis-marker" style={{ left: toSliderPosition(article.analysis.bias.score) }} />
          </div>
        </div>
      </div>

      <div className="highlight-toggle">
        <button
          className={`toggle-btn ${highlightMode === 'ai' ? 'active' : ''}`}
          onClick={() => { setHighlightMode('ai'); setSelectionPopup(null) }}
        >
          AI Highlights
        </button>
        <button
          className={`toggle-btn ${highlightMode === 'user' ? 'active' : ''}`}
          onClick={() => setHighlightMode('user')}
        >
          My Highlights
        </button>
      </div>

      {highlightMode === 'user' && (
        <p className="highlight-hint">Select any text below to tag it as biased.</p>
      )}

      {selectionPopup && (
        <div className="selection-popup" style={{ left: selectionPopup.x, top: selectionPopup.y }}>
          <p className="selection-popup-quote">"{selectionPopup.text.slice(0, 60)}{selectionPopup.text.length > 60 ? '…' : ''}"</p>
          <select
            className="selection-popup-select"
            value={pendingTag.biasLabel}
            onChange={e => setPendingTag(prev => ({ ...prev, biasLabel: e.target.value }))}
          >
            {Object.keys(HIGHLIGHT_META).map(tag => (
              <option key={tag} value={HIGHLIGHT_META[tag].label}>{HIGHLIGHT_META[tag].label}</option>
            ))}
          </select>
          <input
            className="selection-popup-input"
            placeholder="Why is this biased? (optional)"
            value={pendingTag.reason}
            onChange={e => setPendingTag(prev => ({ ...prev, reason: e.target.value }))}
          />
          <div className="selection-popup-actions">
            <button className="selection-popup-confirm" onClick={addHighlight}>Tag it</button>
            <button className="selection-popup-cancel" onClick={() => setSelectionPopup(null)}>Cancel</button>
          </div>
        </div>
      )}

        <div className="article-content" onMouseUp={handleTextSelection}>
          <p>
            {(highlightMode === 'ai' ? contentParts : userContentParts).map((part, index) =>
              part.type === 'highlight' ? (
                <span
                  key={`highlight-${index}`}
                  className={`highlight ${part.cssClass}`}
                  title={`${part.taxonomyLabel}: ${part.description}`}
                >
                  {part.value}
                </span>
              ) : (
                <span key={`text-${index}`}>{part.value}</span>
              )
            )}
          </p>
        </div>

        {usedTaxonomyTags.length > 0 && (
          <div className="highlight-key">
            <h2 className="highlight-key-title">Highlight Key</h2>
            <div className="highlight-key-grid">
              {usedTaxonomyTags.map((tag) => (
                <span key={tag} className={`highlight-chip highlight-${tag}`}>
                  {HIGHLIGHT_META[tag]?.label || tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {evidenceList.length > 0 && (
          <div className="evidence-notes">
            <h2 className="evidence-notes-title">Evidence Notes</h2>
            <div className="evidence-notes-list">
              {evidenceList.map((item, idx) => (
                <div className="evidence-note" key={`${item.startIndex}-${item.endIndex}-${idx}`}>
                  <span className={`evidence-note-tag highlight-${item.taxonomyTag}`}>
                    {item.taxonomyLabel}
                  </span>
                  <p className="evidence-note-quote">"{item.quote || item.highlight}"</p>
                  <p className="evidence-note-reason">{item.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="user-analysis-section">
          <div className="user-analysis-header">
            <h2 className="user-analysis-title">Your Analysis</h2>
            <button
              className="user-analysis-toggle"
              onClick={() => setShowAnalysisForm(prev => !prev)}
            >
              {showAnalysisForm ? 'Hide' : userAnalysis ? 'Edit Your Analysis' : 'Add Your Analysis'}
            </button>
          </div>

          {!showAnalysisForm && (
            <div className="user-analysis-display">
              {!userAnalysis ? (
                <p className="no-analysis-text">No personal analysis submitted yet.</p>
              ) : (
                <>
                  <div className="analysis-item">
                    <div className="analysis-row-header">
                      <span className="analysis-label">Bias</span>
                      <span className="analysis-value">{userBiasLabel}</span>
                    </div>
                    <div className="analysis-slider">
                      <span className="analysis-track" />
                      <span className="analysis-marker" style={{ left: toSliderPosition(userBiasScore) }} />
                    </div>
                  </div>
                  <div className="analysis-item">
                    <div className="analysis-row-header">
                      <span className="analysis-label">Sentiment</span>
                      <span className="analysis-value">{userSentimentLabel}</span>
                    </div>
                    <div className="analysis-slider">
                      <span className="analysis-track" />
                      <span className="analysis-marker" style={{ left: toSliderPosition(userSentimentScore) }} />
                    </div>
                  </div>
                  {userHighlights.length > 0 && (
                    <div className="evidence-notes">
                      <h2 className="evidence-notes-title">Personal Evidence Notes</h2>
                      <div className="evidence-notes-list">
                        {userHighlights.map((item, idx) => (
                          <div className="evidence-note" key={idx}>
                            <span className="evidence-note-tag" style={{ backgroundColor: '#b3d9ff' }}>
                              {item.biasLabel}
                            </span>
                            <p className="evidence-note-quote">"{item.quote?.slice(0, 120)}"</p>
                            {item.reason && <p className="evidence-note-reason">{item.reason}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {showAnalysisForm && (
            <div className="user-analysis-form">
              <div className="form-group">
                <label className="form-label">
                  Bias Score: <strong>{Number(userBiasScore).toFixed(2)}</strong>
                  <span className="form-label-hint"> (−1 = Far Left, +1 = Far Right)</span>
                </label>
                <input
                  type="range"
                  min="-1" max="1" step="0.01"
                  value={userBiasScore}
                  onChange={e => {
                    const val = parseFloat(e.target.value)
                    setUserBiasScore(val)
                    setUserBiasLabel(biasLabelFromScore(val))
                  }}
                  className="bias-score-slider"
                />
                <div className="bias-score-labels">
                  <span>Far Left</span>
                  <span>Center</span>
                  <span>Far Right</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Sentiment Score: <strong>{Number(userSentimentScore).toFixed(2)}</strong>
                  <span className="form-label-hint"> (−1 = Very Negative, +1 = Very Positive)</span>
                </label>
                <input
                  type="range"
                  min="-1" max="1" step="0.01"
                  value={userSentimentScore}
                  onChange={e => {
                    const val = parseFloat(e.target.value)
                    setUserSentimentScore(val)
                    setUserSentimentLabel(sentimentLabelFromScore(val))
                  }}
                  className="bias-score-slider"
                />
                <div className="bias-score-labels">
                  <span>Very Negative</span>
                  <span>Neutral</span>
                  <span>Very Positive</span>
                </div>
              </div>

              {userHighlights.length > 0 && (
                <div className="form-group">
                  <label className="form-label">Your Tagged Passages ({userHighlights.length})</label>
                  {userHighlights.map((h, i) => (
                    <div key={i} className="user-highlight-item">
                      <span className="user-highlight-quote">"{h.quote?.slice(0, 80)}…"</span>
                      <span className="user-highlight-label">{h.biasLabel}</span>
                      <button className="user-highlight-remove" onClick={() => removeHighlight(i)}>✕</button>
                    </div>
                  ))}
                </div>
              )}

              {userHighlights.length === 0 && (
                <p className="highlight-hint">Switch to "My Highlights" above and select text to tag passages.</p>
              )}

              <button
                className="submit-analysis-btn"
                onClick={submitAnalysis}
                disabled={analysisSubmitting}
              >
                {analysisSubmitting ? 'Saving...' : analysisSaved ? '✓ Saved!' : 'Save My Analysis'}
              </button>
            </div>
          )}
        </div>
        <div className="delete-section">
          <button
            className="delete-article-btn"
            onClick={() => setShowDeleteConfirm(true)}
          >
            DELETE ARTICLE
          </button>
        </div>

        {showDeleteConfirm && (
          <div className="delete-overlay">
            <div className="delete-modal">
              <p className="delete-modal-text">Are you sure you want to delete this article? This action cannot be undone.</p>
              <div className="delete-modal-actions">
                <button
                  className="delete-modal-confirm"
                  onClick={handleDeleteArticle}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Yes, Delete'}
                </button>
                <button
                  className="delete-modal-cancel"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  No, Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}