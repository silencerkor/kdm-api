export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')

  if (req.method !== 'GET') {
    return res.status(405).json({
      status: 'error',
      message: 'Method not allowed'
    })
  }

  try {
    const { nama, type } = req.query

    if (!nama) {
      return res.status(400).json({
        status: 'error',
        message: 'nama required'
      })
    }

    const prefix = type === 'pengurus'
      ? 'pengurus_'
      : 'anggota_'

    const keyword = nama.trim().toUpperCase()

    const response = await fetch(
      'https://api.github.com/repos/silencerkor/kdm-api/contents/'
    )

    if (!response.ok) {
      throw new Error('Gagal mengambil daftar file GitHub')
    }

    const files = await response.json()

    const databaseFiles = files.filter(file =>
      file.type === 'file' &&
      file.name.startsWith(prefix)
    )

    const results = []

    for (const file of databaseFiles) {
      const r = await fetch(file.download_url)

      if (!r.ok) {
        continue
      }

      let content

try {
  const raw = await r.text()
  content = JSON.parse(raw)
} catch (error) {
  console.error('File JSON dilewati:', file.name)
  continue
}

      const items = Array.isArray(content)
        ? content
        : [content]

      for (const item of items) {
        if (
          typeof item.name === 'string' &&
          item.name.toUpperCase().includes(keyword)
        ) {
          results.push({
            name: item.name,
            role: item.role ?? null,
            position: item.position ?? null
          })
        }

        if (results.length >= 10) break
      }

      if (results.length >= 10) break
    }

    return res.status(200).json({
      status: 'success',
      total: results.length,
      data: results
    })

  } catch (error) {
    console.error('SEARCH ERROR:', error)

    return res.status(500).json({
      status: 'error',
      message: 'Database search failed'
    })
  }
}
