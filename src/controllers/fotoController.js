import AlunoModel from '../models/alunosModel.js';
import fs from 'fs/promises';
import { processarFoto, removerFoto } from '../utils/fotoHelper.js'

export const uploadFoto = async (req, res) => {
    try {
        if (!req.body) {
            return res.status(400).json({ error: 'Nenhum arquivo enviado!' });
        }

        const { id } = req.params;

        if (isNaN(id)) return res.status(400).json({ error: 'O id enviado não é um numero válido!' });

        const aluno = await AlunoModel.buscarPorId(parseInt(id));

        if (!aluno) {
            removerFoto(req.file.path)
            return res.status(400).json({ error: 'O aluno não possui registro.' });
        }

        if (aluno.foto) {
            await fs.unlink(aluno.foto).catch(() => { });
        }

        aluno.foto = await processarFoto(req.file.path);

        await aluno.atualizar();
        return res.status(200).json({ message: 'Foto salva com sucesso!'});

    } catch (error) {
        console.error('Erro ao salvar foto:', error);
        res.status(500).json({ error: 'Erro interno ao salvar foto do aluno.' });
    }
};

export const verFoto = async (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const aluno = await AlunoModel.buscarPorId(parseInt(id));

        if (!aluno) {
            return res.status(404).json({ error: 'Registro de aluno não encontrado.' });
        }
        if (!aluno.foto) {
            return res.status(404).json({ error: 'Este aluno nao tem foto cadastrada.' });
        }

        res.sendFile(aluno.foto, { root: '.' });
    } catch (error) {
        console.error('Erro ao buscar:', error);
        res.status(500).json({ error: 'Erro ao buscar foto' });
    }
};
