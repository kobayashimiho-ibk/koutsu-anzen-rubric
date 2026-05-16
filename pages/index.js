import Head from 'next/head'
import { useState, useEffect, useCallback } from 'react'

// ── こうもくとれべる ───────────────────────────────────
const RUBRIC_ITEMS = [
  { id: 1,  category: "🚶 あるきかた",     name: "ほどうをあるく",              emoji: "🚶" },
  { id: 2,  category: "🚶 あるきかた",     name: "どうろにとびださない",         emoji: "🛑" },
  { id: 3,  category: "🚶 あるきかた",     name: "いちれつにならんであるく",     emoji: "👣" },
  { id: 4,  category: "🚦 しんごう",       name: "しんごうをみる",               emoji: "👁️" },
  { id: 5,  category: "🚦 しんごう",       name: "あおになるまでまつ",           emoji: "⏳" },
  { id: 6,  category: "🦓 おうだん",       name: "おうだんほどうでわたる",       emoji: "🦓" },
  { id: 7,  category: "🦓 おうだん",       name: "わたるまえにひだりみぎをみる", emoji: "👀" },
  { id: 8,  category: "🦓 おうだん",       name: "てをあげてわたる",             emoji: "✋" },
  { id: 9,  category: "⚠️ きけんをさける", name: "くるまがきたらとまる",         emoji: "🚗" },
  { id: 10, category: "⚠️ きけんをさける", name: "あんぜんなばしょでまつ",       emoji: "🏠" },
]

const LEVELS = [
  { stars: "1 ☆",    label: "まだむずかしい",           emoji: "😓", color: "#FF6B6B", light: "#FFE8E8", dark: "#cc4444" },
  { stars: "2 ☆☆",   label: "てつだってもらえばできる", emoji: "🤝", color: "#FFA500", light: "#FFF3DC", dark: "#cc8400" },
  { stars: "3 ☆☆☆",  label: "ことばかけがあればできる", emoji: "💬", color: "#4CAF50", light: "#E8F5E9", dark: "#357a38" },
  { stars: "4 ★★★★", label: "じぶんでできる",           emoji: "⭐", color: "#2196F3", light: "#E3F2FD", dark: "#1565c0" },
]

const CAT_ORDER = ["🚶 あるきかた", "🚦 しんごう", "🦓 おうだん", "⚠️ きけんをさける"]
const CAT_STYLE = {
  "🚶 あるきかた":     { bg: "#E3F2FD", bar: "#1565C0", text: "#1565C0" },
  "🚦 しんごう":       { bg: "#FFF8E1", bar: "#F57F17", text: "#E65100" },
  "🦓 おうだん":       { bg: "#E8F5E9", bar: "#2E7D32", text: "#2E7D32" },
  "⚠️ きけんをさける": { bg: "#FFEBEE", bar: "#B71C1C", text: "#B71C1C" },
}

// ── よみこみちゅう ─────────────────────────────────────
function Spinner() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 16 }}>
      <div style={{ fontSize: 48, animation: 'spin 1.2s linear infinite' }}>🚦</div>
      <p style={{ color: '#888', fontFamily: 'var(--font)' }}>よみこんでいます…</p>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

// ── せいこうインジケーター ─────────────────────────────
function SavedBadge({ show }) {
  return (
    <span style={{
      display: 'inline-block',
      background: '#4CAF50',
      color: '#fff',
      fontSize: 11,
      padding: '2px 8px',
      borderRadius: 20,
      marginLeft: 8,
      opacity: show ? 1 : 0,
      transition: 'opacity 0.3s',
      fontFamily: 'var(--font)',
    }}>✅ きろくしました</span>
  )
}

// ── じどうカード（リストビュー） ───────────────────────
function StudentCard({ student, onClick }) {
  const pct = Math.round((student.achieved / student.total) * 100)
  const color = pct === 100 ? '#2196F3' : pct >= 60 ? '#4CAF50' : pct >= 30 ? '#FFA500' : '#FF6B6B'
  return (
    <button onClick={onClick} style={{
      background: '#fff',
      border: `2px solid ${color}20`,
      borderLeft: `5px solid ${color}`,
      borderRadius: 14,
      padding: '16px 18px',
      cursor: 'pointer',
      textAlign: 'left',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      transition: 'transform 0.15s, box-shadow 0.15s',
      boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
      fontFamily: 'var(--font)',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.12)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.07)' }}
    >
      <div style={{
        width: 52, height: 52, borderRadius: '50%',
        background: `${color}18`,
        border: `2px solid ${color}40`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 22, flexShrink: 0,
      }}>
        {pct === 100 ? '🌟' : pct >= 60 ? '😊' : pct >= 30 ? '🙂' : '😓'}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 800, fontSize: 17, color: '#222', marginBottom: 6 }}>{student.name}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, height: 8, background: '#f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 4, transition: 'width 0.5s' }} />
          </div>
          <span style={{ fontSize: 13, color, fontWeight: 700, flexShrink: 0 }}>
            ⭐ {student.achieved}/{student.total}
          </span>
        </div>
        {student.date && <div style={{ fontSize: 11, color: '#aaa', marginTop: 4 }}>さいごのひょうか：{student.date}</div>}
      </div>
      <div style={{ fontSize: 20, color: '#ccc' }}>›</div>
    </button>
  )
}

// ── れべるボタン ────────────────────────────────────────
function LevelButton({ level, selected, onClick, saving }) {
  const isSelected = selected === level.stars
  return (
    <button
      onClick={onClick}
      disabled={saving}
      style={{
        flex: 1,
        padding: '10px 4px',
        borderRadius: 12,
        border: `2px solid ${isSelected ? level.color : '#e0e0e0'}`,
        background: isSelected ? level.color : level.light,
        color: isSelected ? '#fff' : level.dark,
        cursor: saving ? 'wait' : 'pointer',
        fontFamily: 'var(--font)',
        fontWeight: isSelected ? 800 : 600,
        fontSize: 11,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        transition: 'all 0.15s',
        opacity: saving ? 0.7 : 1,
        boxShadow: isSelected ? `0 4px 12px ${level.color}60` : 'none',
        transform: isSelected ? 'scale(1.04)' : 'scale(1)',
        lineHeight: 1.3,
        minWidth: 0,
      }}
    >
      <span style={{ fontSize: 20 }}>{level.emoji}</span>
      <span style={{ fontSize: 10 }}>{level.stars}</span>
      <span style={{ fontSize: 9, opacity: 0.85 }}>{level.label}</span>
    </button>
  )
}

// ── こうもく1こぶん ─────────────────────────────────────
function RubricRow({ item, score, onEvaluate }) {
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)

  const handleClick = async (level) => {
    if (saving) return
    setSaving(true)
    await onEvaluate(item.id, level.stars)
    setSaving(false)
    setJustSaved(true)
    setTimeout(() => setJustSaved(false), 2000)
  }

  return (
    <div style={{ padding: '14px 0', borderBottom: '1px solid #f0f0f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <span style={{ fontSize: 26 }}>{item.emoji}</span>
        <span style={{ fontWeight: 700, fontSize: 14, color: '#333', flex: 1 }}>{item.name}</span>
        <SavedBadge show={justSaved} />
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {LEVELS.map(lv => (
          <LevelButton
            key={lv.stars}
            level={lv}
            selected={score}
            onClick={() => handleClick(lv)}
            saving={saving}
          />
        ))}
      </div>
    </div>
  )
}

// ── カテゴリーセクション ────────────────────────────────
function CategorySection({ category, items, scores, onEvaluate }) {
  const style = CAT_STYLE[category] || { bg: '#f5f5f5', bar: '#999', text: '#333' }
  return (
    <div style={{ marginBottom: 20, background: style.bg, borderRadius: 16, overflow: 'hidden' }}>
      <div style={{
        background: style.bar,
        color: '#fff',
        padding: '10px 16px',
        fontWeight: 800,
        fontSize: 14,
        letterSpacing: 0.3,
      }}>
        {category}
      </div>
      <div style={{ padding: '4px 16px 8px' }}>
        {items.map(item => (
          <RubricRow
            key={item.id}
            item={item}
            score={scores[item.id] || ''}
            onEvaluate={onEvaluate}
          />
        ))}
      </div>
    </div>
  )
}

// ── メインページ ────────────────────────────────────────
export default function Home() {
  const [view, setView] = useState('list')       // 'list' | 'evaluate'
  const [students, setStudents] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)

  const fetchStudents = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/students')
      const data = await res.json()
      if (data.ok) setStudents(data.students || [])
      else setError(data.error || 'よみこみにしっぱいしました')
    } catch {
      setError('つうしんにしっぱいしました')
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchStudents() }, [fetchStudents])

  const handleEvaluate = useCallback(async (itemId, level) => {
    if (!selected) return
    // オプティミスティックアップデート
    setStudents(prev => prev.map(s =>
      s.name === selected
        ? { ...s, scores: { ...s.scores, [itemId]: level }, achieved: Object.values({ ...s.scores, [itemId]: level }).filter(v => v === '4 ★★★★').length }
        : s
    ))
    await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'evaluate', studentName: selected, itemId, level }),
    })
  }, [selected])

  const handleAddStudent = async () => {
    if (!newName.trim()) return
    setAdding(true)
    const res = await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'addStudent', name: newName.trim() }),
    })
    const data = await res.json()
    setAdding(false)
    if (data.ok) {
      setNewName('')
      setShowAdd(false)
      await fetchStudents()
    } else {
      alert(data.error || 'ついかにしっぱいしました')
    }
  }

  const selectedStudent = students.find(s => s.name === selected)

  return (
    <>
      <Head>
        <title>🚦 こうつうあんぜん るーぶりっく</title>
      </Head>

      <style>{`
        :root { --font: 'M PLUS Rounded 1c', 'Hiragino Kaku Gothic ProN', sans-serif; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f5f7fa; font-family: var(--font); -webkit-font-smoothing: antialiased; }
        button { font-family: var(--font); }
        input { font-family: var(--font); }
      `}</style>

      {/* ── ヘッダー ── */}
      <header style={{
        background: 'linear-gradient(135deg, #1a73e8 0%, #0d47a1 100%)',
        color: '#fff',
        padding: '0 16px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 12px rgba(26,115,232,0.3)',
      }}>
        <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 12, height: 60 }}>
          {view === 'evaluate' && (
            <button onClick={() => { setView('list'); setSelected(null) }} style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: 10,
              color: '#fff',
              padding: '6px 14px',
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 700,
            }}>← もどる</button>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: view === 'evaluate' ? 15 : 17, lineHeight: 1.2 }}>
              {view === 'evaluate' ? `👦 ${selected}` : '🚦 こうつうあんぜん るーぶりっく'}
            </div>
            {view === 'list' && (
              <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>
                とくべつしえんがっこう しょうがくぶ1ねんせい
              </div>
            )}
          </div>
          {view === 'list' && (
            <button onClick={fetchStudents} style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: 10,
              color: '#fff',
              padding: '6px 12px',
              cursor: 'pointer',
              fontSize: 18,
            }} title="こうしんする">🔄</button>
          )}
        </div>
      </header>

      <main style={{ maxWidth: 640, margin: '0 auto', padding: '20px 16px 100px' }}>

        {/* ── リストビュー ── */}
        {view === 'list' && (
          <>
            {loading && <Spinner />}
            {error && (
              <div style={{ background: '#FFEBEE', border: '1px solid #FFCDD2', borderRadius: 12, padding: 16, marginBottom: 16, color: '#C62828', fontSize: 14 }}>
                ❌ {error}<br />
                <small style={{ opacity: 0.7 }}>GAS_URLのせっていをかくにんしてください</small>
              </div>
            )}
            {!loading && !error && (
              <>
                {/* じどうすう */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <p style={{ color: '#888', fontSize: 13 }}>
                    こどもの かず：<strong style={{ color: '#333' }}>{students.filter(s => !s.name.includes('（れい）')).length}にん</strong>
                  </p>
                </div>

                {/* れべる はんれい */}
                <div style={{ display: 'flex', gap: 6, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
                  {LEVELS.map(lv => (
                    <div key={lv.stars} style={{
                      background: lv.light,
                      border: `1px solid ${lv.color}30`,
                      borderRadius: 10,
                      padding: '6px 10px',
                      textAlign: 'center',
                      flexShrink: 0,
                      fontSize: 10,
                      color: lv.dark,
                      fontWeight: 700,
                    }}>
                      <div style={{ fontSize: 16 }}>{lv.emoji}</div>
                      <div>{lv.stars}</div>
                      <div style={{ fontSize: 9, opacity: 0.8 }}>{lv.label}</div>
                    </div>
                  ))}
                </div>

                {/* じどうリスト */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {students.filter(s => !s.name.includes('（れい）')).map(student => (
                    <StudentCard
                      key={student.name}
                      student={student}
                      onClick={() => { setSelected(student.name); setView('evaluate') }}
                    />
                  ))}
                  {students.filter(s => !s.name.includes('（れい）')).length === 0 && (
                    <div style={{ textAlign: 'center', color: '#aaa', padding: '40px 0', fontSize: 14 }}>
                      <div style={{ fontSize: 48, marginBottom: 12 }}>👤</div>
                      <div>こどもがまだいません</div>
                      <div style={{ fontSize: 12, marginTop: 4 }}>したの「＋」ボタンからついかしてください</div>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}

        {/* ── ひょうかビュー ── */}
        {view === 'evaluate' && selectedStudent && (
          <>
            {/* スコアサマリー */}
            <div style={{
              background: '#fff',
              borderRadius: 16,
              padding: 20,
              marginBottom: 20,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}>
              <div style={{ fontSize: 48 }}>
                {selectedStudent.achieved === selectedStudent.total ? '🌟' :
                 selectedStudent.achieved >= 7 ? '😊' :
                 selectedStudent.achieved >= 4 ? '🙂' : '😓'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 6 }}>{selectedStudent.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1, height: 12, background: '#f0f0f0', borderRadius: 6, overflow: 'hidden' }}>
                    <div style={{
                      width: `${(selectedStudent.achieved / selectedStudent.total) * 100}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #4CAF50, #2196F3)',
                      borderRadius: 6,
                      transition: 'width 0.5s',
                    }} />
                  </div>
                  <span style={{ fontWeight: 800, color: '#2196F3', fontSize: 15 }}>
                    ⭐ {selectedStudent.achieved}/{selectedStudent.total}
                  </span>
                </div>
              </div>
            </div>

            {/* こうもくひょうか */}
            {CAT_ORDER.map(cat => {
              const items = RUBRIC_ITEMS.filter(i => i.category === cat)
              return (
                <CategorySection
                  key={cat}
                  category={cat}
                  items={items}
                  scores={selectedStudent.scores}
                  onEvaluate={handleEvaluate}
                />
              )
            })}
          </>
        )}
      </main>

      {/* ── こどもをついかするフローティングボタン（リストビューのみ） ── */}
      {view === 'list' && (
        <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 200 }}>
          <button
            onClick={() => setShowAdd(true)}
            style={{
              width: 56, height: 56,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #1a73e8, #0d47a1)',
              color: '#fff',
              border: 'none',
              fontSize: 28,
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(26,115,232,0.5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'transform 0.15s',
            }}
            title="こどもをついかする"
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >＋</button>
        </div>
      )}

      {/* ── こどもをついかするモーダル ── */}
      {showAdd && (
        <div
          onClick={e => { if (e.target === e.currentTarget) setShowAdd(false) }}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.45)',
            zIndex: 300,
            display: 'flex', alignItems: 'flex-end',
          }}
        >
          <div style={{
            background: '#fff',
            borderRadius: '20px 20px 0 0',
            padding: '28px 24px 40px',
            width: '100%',
            maxWidth: 640,
            margin: '0 auto',
          }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, textAlign: 'center' }}>
              👦 こどもをついかする
            </h2>
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddStudent()}
              placeholder="なまえをにゅうりょく（れい：やまだ はなこ）"
              autoFocus
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                border: '2px solid #e0e0e0',
                fontSize: 16,
                outline: 'none',
                marginBottom: 16,
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = '#1a73e8'}
              onBlur={e => e.target.style.borderColor = '#e0e0e0'}
            />
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => { setShowAdd(false); setNewName('') }}
                style={{
                  flex: 1, padding: '14px 0', borderRadius: 12,
                  border: '2px solid #e0e0e0', background: '#fff',
                  fontSize: 15, fontWeight: 700, cursor: 'pointer', color: '#666',
                }}
              >キャンセル</button>
              <button
                onClick={handleAddStudent}
                disabled={adding || !newName.trim()}
                style={{
                  flex: 2, padding: '14px 0', borderRadius: 12,
                  border: 'none',
                  background: adding || !newName.trim() ? '#ccc' : 'linear-gradient(135deg, #1a73e8, #0d47a1)',
                  color: '#fff',
                  fontSize: 15, fontWeight: 800, cursor: adding ? 'wait' : 'pointer',
                }}
              >{adding ? 'ついかちゅう…' : '＋ ついかする'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
