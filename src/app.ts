import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import bodyParser from 'body-parser'
import routes from './router'

const app = express()
const JSON_BODY_LIMIT = '10mb'

app.use(express.json({ limit: JSON_BODY_LIMIT }))

app.use(
  cors({
    origin: "*", 
    credentials: true, 
    methods: "GET, POST, OPTIONS, PUT, PATCH, DELETE",
    allowedHeaders: "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  })
)

app.use(bodyParser.urlencoded({ extended: true, limit: JSON_BODY_LIMIT }))
app.use(bodyParser.json({ limit: JSON_BODY_LIMIT }))

app.use(cookieParser())

app.use(morgan("dev"))

app.use("/", routes)

app.get('/', (req, res) => {
  res.send('API funcionando 🚀')
})

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  const status = err.status || 500
  const message = err.message || err
  console.error(err)
  res.status(status).send(message)
})

export default app