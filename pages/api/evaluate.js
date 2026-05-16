export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const gasUrl = process.env.GAS_URL
  if (!gasUrl) return res.status(500).json({ ok: false, error: 'GAS_URL がせっていされていません' })

  try {
    const response = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
      redirect: 'follow',
    })
    const data = await response.json()
    res.status(200).json(data)
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
}
