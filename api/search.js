export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')

  const { nama, type } = req.query

  if (!nama) return res.status(400).json({ error: 'nama required' })

  const nama_upper = nama.toUpperCase()
  const prefix = type === 'pengurus' ? 'pengurus' : 'anggota'
  const results = []

  const letters = 'abcdefghijklmnopqrstuvwxyz'

  outer:
  for (const a of letters) {
    for (const b of letters) {
      const suffix = a + b
      const url = `https://raw.githubusercontent.com/silencerkor/kdm-api/main/${prefix}_${suffix}`

      try {
        const r = await fetch(url)
        if (!r.ok) break outer

        const text = await r.text()

try {
  const parsed = JSON.parse(text)

  const items = Array.isArray(parsed) ? parsed : [parsed]

  for (const item of items) {
    if (
      item.name &&
      item.name.toUpperCase().includes(nama_upper)
    ) {
      results.push(item)
    }
  }
} catch (e) {
  console.error('Format JSON tidak valid')
}
          buffer += line
          if (line.trim() === '};' || line.trim() === '}') {
            try {
              const clean = buffer.trim().replace(/,$/, '')
              const item = JSON.parse(clean)
              if (item.name && item.name.toUpperCase().includes(nama_upper)) {
                results.push(item)
              }
            } catch(e) {}
            buffer = ''
          }
        }
      } catch(e) {
        break outer
      }

      if (results.length >= 10) break outer
    }
  }

  res.json({
    status: 'success',
    total: results.length,
    data: results
  })
}
