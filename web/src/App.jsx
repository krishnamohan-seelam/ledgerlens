import { useEffect, useState } from 'react'
import { getParsed } from './shared/lib/http.js'
import { PageSchema, TransactionSchema } from './shared/api/schema.js'
import './App.css'

const API_URL = 'http://127.0.0.1:8000/api/v1/transactions'

function App() {
  const [items, setItems] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    getParsed(API_URL, PageSchema(TransactionSchema))
      .then((page) => {
        console.log(page)
        setItems(page.items)
      })
      .catch((err) => {
        console.error(err)
        setError(err.message)
      })
  }, [])

  return (
    <section id="center">
      <h1>Transactions</h1>
      {error && <p role="alert">Failed to load: {error}</p>}
      <ul>
        {items.map((t) => (
          <li key={t.id}>
            #{t.id} · {t.amountMinor / 100} {t.currency} · {t.status}
            {t.counterParty ? ` · ${t.counterParty}` : ''}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default App
