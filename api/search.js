
export default async function handler(req, res) {
  try {
    const url = req.query.url

    if (!url || !url.startsWith(
      'https://raw.githubusercontent.com/'
    )) {
      return res.status(400).json({
        status: 'error',
        message: 'URL GitHub raw tidak valid'
      })
    }

    const response = await fetch(url)

    if (!response.ok) {
      return res.status(502).json({
        status: 'error',
        message: 'Download gagal',
        upstreamStatus: response.status
      })
    }

    const raw = await response.text()

    let parsed

    try {
      parsed = JSON.parse(raw)
    } catch (error) {
      return res.status(200).json({
        status: 'invalid_json',
        bytes: Buffer.byteLength(raw),
        error: error.message
      })
    }

    return res.status(200).json({
      status: 'success',
      bytes: Buffer.byteLength(raw),
      isArray: Array.isArray(parsed),
      total: Array.isArray(parsed) ? parsed.length : 1
    })

  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message
    })
  }
}

