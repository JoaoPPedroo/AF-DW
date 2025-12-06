import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

const app = express();
app.use(express.json());

app.use(cors({
    origin: 'http://localhost:4200',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false 
}))

//Conexão
mongoose.connect(process.env.MONGODB_URI, {dbName: 'AF' })
    .then(() => console.log('Conectado ao MongoDB'))
    .catch(err => console.error('Erro na conexão:', err.message));

//Modelo Lançamentos
const lancamentosSchema = new mongoose.Schema({
    data_lanc: { type: Date, required: true, trim: true},
    valor: { type: Number, required: true, min: 0},
    categoria: { type: String, required: true, trim: true},
    descricao: { type: String, required: true, trim: true}
}, {collection: 'Lancamentos', timestamps: true});
const Lancamento = mongoose.model('Lancamento', lancamentosSchema, 'Lancamentos');

//Rota inicial
app.get('/', (req, res) => res.json({msg: 'API rodando'}));

//Criar lançamento
app.post('/lancamentos', async (req, res) => {
    const lancamento = await Lancamento.create(req.body);
    res.status(201).json(lancamento);
});

//Listar lançamentos
app.get('/lancamentos', async (req, res) => {
    const lancamentos = await Lancamento.find();
    res.json(lancamentos);
});

//Iniciar o servidor
app.listen(process.env.PORT, () =>
    console.log(`Servidor rodando em http://localhost:${process.env.PORT}`)
);

//Finalizar CRUD
app.put('/lancamentos/:id', async (req, res) => {
    try {
        if(!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'ID inválido' });
        }
        const lancamento = await Lancamento.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true, overwrite: true}
        );
        if (!lancamento) return res.status(404).json({ error: 'Lançamento não encontrado' });
        res.json(lancamento);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

//Deletar
app.delete('/lancamentos/:id', async (req, res) => {
    try{
        if (!mongoose.isValidObjectId(req.params.id)){
            return res.status(400).json({ error: 'ID inválido' });
        }
        const lancamento = await Lancamento.findByIdAndDelete(req.params.id);
        if(!lancamento) return res.status(404).json({ error: 'Lancamento não encontrado '});
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//Consulta pelo ID
app.get('/lancamentos/:id', async(req, res) => {
    try{
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'ID inválido' });
        }
        const lancamento = await Lancamento.findById(req.params.id);
        if (!lancamento) return res.status(404).json({ error: 'Lançamento não encontrado' });
        res.json(lancamento);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});