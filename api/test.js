
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      status: 'error',
      message: 'Method not allowed'
    })
  }

  try {
    // Mengambil file JSON khusus pengujian sintetis
    const url =
      'https://raw.githubusercontent.com/silencerkor/kdm-api/refs/heads/main/anggota_ab'

    const response = await fetch(url)

    if (!response.ok) {
      return res.status(502).json({
        status: 'download_failed',
        upstream_status: response.status
      })
    }

    const raw = await response.text()
    const bytes = Buffer.byteLength(raw, 'utf8')

    let data

    try {
      data = JSON.parse(raw)
    } catch (error) {
      return res.status(200).json({
        status: 'invalid_json',
        bytes,
        error: error.message
      })
    }

    return res.status(200).json({
      status: 'success',
      message: 'Download dan parsing berhasil',
      bytes,
      is_array: Array.isArray(data),
      total: Array.isArray(data) ? data.length : 1
    })

  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message
    })
  }
}
