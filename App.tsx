import React, { useCallback, useMemo, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  Alert,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaskedTextInput } from 'react-native-mask-text';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Tipos para as preferências
type Especie = 'Cachorro' | 'Gato' | '';
type Sexo = 'Macho' | 'Fêmea' | '';
type Idade = 'Filhote' | 'Adulto' | 'Idoso' | '';
type Porte = 'Pequeno' | 'Médio' | 'Grande' | '';

export default function App(): JSX.Element {
  // Seus Dados
  const [nomeCompleto, setNomeCompleto] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [emailDisponivel, setEmailDisponivel] = useState<boolean | null>(null);
  const [celular, setCelular] = useState<string>('');
  const [dataNascimento, setDataNascimento] = useState<string>('');
  const [senha, setSenha] = useState<string>('');
  const [confirmacaoSenha, setConfirmacaoSenha] = useState<string>('');

  // Preferências
  const [especie, setEspecie] = useState<Especie>('');
  const [sexo, setSexo] = useState<Sexo>('');
  const [idade, setIdade] = useState<Idade>('');
  const [porte, setPorte] = useState<Porte>('');

  // Foco
  const emailRef = useRef<TextInput>(null);
  const celularRef = useRef<TextInput>(null);
  const dataRef = useRef<TextInput>(null);
  const senhaRef = useRef<TextInput>(null);
  const confirmacaoRef = useRef<TextInput>(null);

  // Validações
  const isNomeValido = useMemo(() => nomeCompleto.trim().split(' ').length >= 2, [nomeCompleto]);
  const isEmailFormatoValido = useMemo(() => /[^@\s]+@[^@\s]+\.[^@\s]+/.test(email.trim()), [email]);
  const isCelularValido = useMemo(() => celular.replace(/\D/g, '').length === 11, [celular]);
  const isDataValida = useMemo(() => validarDataDDMMAAAA(dataNascimento), [dataNascimento]);
  const isSenhaValida = useMemo(() => senha.length >= 6, [senha]);
  const isConfirmacaoOk = useMemo(() => confirmacaoSenha === senha && confirmacaoSenha.length > 0, [confirmacaoSenha, senha]);

  const isEmailOk = isEmailFormatoValido && emailDisponivel !== false; // true, null (pendente) ou false

  const secaoDadosValida = isNomeValido && isEmailOk && isCelularValido && isDataValida && isSenhaValida && isConfirmacaoOk;
  const secaoPreferenciasValida = Boolean(especie && sexo && idade && porte);
  const formValido = secaoDadosValida && secaoPreferenciasValida;

  // Verificação assíncrona simulada de e-mail
  const verificarEmailAssincrono = useCallback(async (valorEmail: string) => {
    if (!/[^@\s]+@[^@\s]+\.[^@\s]+/.test(valorEmail.trim())) {
      setEmailDisponivel(null);
      return;
    }
    setEmailDisponivel(null); // estado pendente
    await new Promise((r) => setTimeout(r, 700));
    // Simulação: emails contendo "teste" são considerados já usados
    const jaUsado = valorEmail.toLowerCase().includes('teste');
    setEmailDisponivel(!jaUsado);
  }, []);

  const onSubmit = useCallback(() => {
    if (!formValido) return;
    Keyboard.dismiss();
    Alert.alert('Cadastro enviado', 'Recebemos seu cadastro e preferências. Entraremos em contato!');
  }, [formValido]);

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>Cadastro para Adoção de Pets</Text>

        {/* Seção: Seus Dados */}
        <Text style={styles.secaoTitulo}>Seus Dados</Text>

        <CampoTexto
          label="Nome Completo"
          placeholder="Digite seu nome completo"
          value={nomeCompleto}
          onChangeText={setNomeCompleto}
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
          erro={nomeCompleto.length > 0 && !isNomeValido ? 'Informe nome e sobrenome' : ''}
        />

        <CampoTexto
          refInput={emailRef}
          label="E-mail"
          placeholder="seuemail@exemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            setEmailDisponivel(null);
          }}
          onBlur={() => verificarEmailAssincrono(email)}
          returnKeyType="next"
          onSubmitEditing={() => celularRef.current?.focus()}
          iconeEstadoEmail={
            email.length === 0
              ? 'none'
              : isEmailFormatoValido
              ? emailDisponivel === null
                ? 'loading'
                : emailDisponivel
                ? 'ok'
                : 'error'
              : 'error'
          }
          erro={
            email.length === 0
              ? ''
              : !isEmailFormatoValido
              ? 'E-mail inválido'
              : emailDisponivel === false
              ? 'E-mail já utilizado'
              : ''
          }
        />

        <CampoMascara
          refInput={celularRef}
          label="Celular"
          placeholder="(00) 00000-0000"
          mask="(99) 99999-9999"
          keyboardType="phone-pad"
          value={celular}
          onChangeText={setCelular}
          returnKeyType="next"
          onSubmitEditing={() => dataRef.current?.focus()}
          erro={celular.length > 0 && !isCelularValido ? 'Celular inválido' : ''}
        />

        <CampoMascara
          refInput={dataRef}
          label="Data de Nascimento"
          placeholder="DD/MM/AAAA"
          mask="99/99/9999"
          keyboardType="number-pad"
          value={dataNascimento}
          onChangeText={setDataNascimento}
          returnKeyType="next"
          onSubmitEditing={() => senhaRef.current?.focus()}
          erro={dataNascimento.length > 0 && !isDataValida ? 'Data inválida' : ''}
        />

        <CampoTexto
          refInput={senhaRef}
          label="Senha"
          placeholder="Mínimo 6 caracteres"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          returnKeyType="next"
          onSubmitEditing={() => confirmacaoRef.current?.focus()}
          erro={senha.length > 0 && !isSenhaValida ? 'Mínimo 6 caracteres' : ''}
        />

        <CampoTexto
          refInput={confirmacaoRef}
          label="Confirmação de Senha"
          placeholder="Repita sua senha"
          secureTextEntry
          value={confirmacaoSenha}
          onChangeText={setConfirmacaoSenha}
          returnKeyType="done"
          onSubmitEditing={Keyboard.dismiss}
          erro={confirmacaoSenha.length > 0 && !isConfirmacaoOk ? 'Senhas não conferem' : ''}
        />

        {/* Seção: Preferências para Adoção */}
        <Text style={styles.secaoTitulo}>Preferências para Adoção</Text>

        <GrupoSelecao
          titulo="Espécie"
          opcoes={["Cachorro", "Gato"]}
          valor={especie}
          onChange={(v) => setEspecie(v as Especie)}
        />

        <GrupoSelecao
          titulo="Sexo"
          opcoes={["Macho", "Fêmea"]}
          valor={sexo}
          onChange={(v) => setSexo(v as Sexo)}
        />

        <GrupoSelecao
          titulo="Idade"
          opcoes={["Filhote", "Adulto", "Idoso"]}
          valor={idade}
          onChange={(v) => setIdade(v as Idade)}
        />

        <GrupoSelecao
          titulo="Porte"
          opcoes={["Pequeno", "Médio", "Grande"]}
          valor={porte}
          onChange={(v) => setPorte(v as Porte)}
        />

        <TouchableOpacity
          style={[styles.botao, !formValido && styles.botaoDesabilitado]}
          disabled={!formValido}
          onPress={onSubmit}
          activeOpacity={0.8}
        >
          <Text style={styles.botaoTexto}>Quero Adotar!</Text>
        </TouchableOpacity>

        <View style={styles.espacoFim} />
      </ScrollView>
    </View>
  );
}

// Componentes reutilizáveis

type CampoTextoProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (t: string) => void;
  erro?: string;
  keyboardType?: TextInput['props']['keyboardType'];
  returnKeyType?: TextInput['props']['returnKeyType'];
  onSubmitEditing?: () => void;
  secureTextEntry?: boolean;
  autoCapitalize?: TextInput['props']['autoCapitalize'];
  refInput?: React.RefObject<TextInput>;
  iconeEstadoEmail?: 'none' | 'loading' | 'ok' | 'error';
  onBlur?: () => void;
};

function CampoTexto(props: CampoTextoProps): JSX.Element {
  const {
    label,
    placeholder,
    value,
    onChangeText,
    erro,
    keyboardType,
    returnKeyType,
    onSubmitEditing,
    secureTextEntry,
    autoCapitalize,
    refInput,
    iconeEstadoEmail = 'none',
    onBlur,
  } = props;

  return (
    <View style={styles.campoContainer}>
      <View style={styles.labelLinha}>
        <Text style={styles.label}>{label}</Text>
        {iconeEstadoEmail !== 'none' && (
          <IconeEstado estado={iconeEstadoEmail} />
        )}
      </View>
      <TextInput
        ref={refInput}
        style={[styles.input, erro ? styles.inputErro : null]}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        onBlur={onBlur}
      />
      {!!erro && <Text style={styles.erro}>{erro}</Text>}
    </View>
  );
}

type CampoMascaraProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (t: string) => void;
  erro?: string;
  keyboardType?: TextInput['props']['keyboardType'];
  returnKeyType?: TextInput['props']['returnKeyType'];
  onSubmitEditing?: () => void;
  mask: string;
  refInput?: React.RefObject<TextInput>;
};

function CampoMascara(props: CampoMascaraProps): JSX.Element {
  const { label, placeholder, value, onChangeText, erro, keyboardType, returnKeyType, onSubmitEditing, mask, refInput } = props;
  return (
    <View style={styles.campoContainer}>
      <Text style={styles.label}>{label}</Text>
      <MaskedTextInput
        ref={refInput as any}
        style={[styles.input, erro ? styles.inputErro : null]}
        placeholder={placeholder}
        keyboardType={keyboardType}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        value={value}
        onChangeText={(text, _raw) => onChangeText(text)}
        mask={mask}
      />
      {!!erro && <Text style={styles.erro}>{erro}</Text>}
    </View>
  );
}

type GrupoSelecaoProps = {
  titulo: string;
  opcoes: string[];
  valor: string;
  onChange: (v: string) => void;
};

function GrupoSelecao({ titulo, opcoes, valor, onChange }: GrupoSelecaoProps): JSX.Element {
  return (
    <View style={styles.grupoSelecao}>
      <Text style={styles.grupoTitulo}>{titulo}</Text>
      <View style={styles.linhaOpcoes}>
        {opcoes.map((op) => {
          const selecionado = valor === op;
          return (
            <TouchableOpacity
              key={op}
              style={[styles.botaoOpcao, selecionado && styles.botaoOpcaoSelecionado]}
              onPress={() => onChange(op)}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons
                name={selecionado ? 'check-circle' : 'checkbox-blank-circle-outline'}
                size={18}
                color={selecionado ? '#0a7ea4' : '#777'}
              />
              <Text style={[styles.textoOpcao, selecionado && styles.textoOpcaoSelecionado]}>{op}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

type IconeEstadoProps = { estado: 'none' | 'loading' | 'ok' | 'error' };
function IconeEstado({ estado }: IconeEstadoProps): JSX.Element | null {
  if (estado === 'none') return null;
  if (estado === 'loading') {
    return <MaterialCommunityIcons name="loading" size={16} color="#888" />;
  }
  if (estado === 'ok') {
    return <MaterialCommunityIcons name="check-circle" size={16} color="#2e7d32" />;
  }
  return <MaterialCommunityIcons name="close-circle" size={16} color="#c62828" />;
}

function validarDataDDMMAAAA(valor: string): boolean {
  const m = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return false;
  const dia = Number(m[1]);
  const mes = Number(m[2]);
  const ano = Number(m[3]);
  if (mes < 1 || mes > 12) return false;
  const diasNoMes = new Date(ano, mes, 0).getDate();
  if (dia < 1 || dia > diasNoMes) return false;
  const data = new Date(ano, mes - 1, dia);
  const hoje = new Date();
  if (data > hoje) return false; // não permite data futura
  return true;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fb',
  },
  scroll: {
    padding: 16,
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    color: '#0a3343',
  },
  secaoTitulo: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
    color: '#0a3343',
  },
  campoContainer: {
    marginBottom: 12,
  },
  labelLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    color: '#0a3343',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d0d7de',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0a3343',
  },
  inputErro: {
    borderColor: '#e53935',
  },
  erro: {
    marginTop: 6,
    color: '#e53935',
    fontSize: 12,
  },
  grupoSelecao: {
    marginTop: 4,
    marginBottom: 8,
  },
  grupoTitulo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0a3343',
    marginBottom: 8,
  },
  linhaOpcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  botaoOpcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#d0d7de',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  botaoOpcaoSelecionado: {
    borderColor: '#0a7ea4',
    backgroundColor: '#e7f6fb',
  },
  textoOpcao: {
    color: '#0a3343',
    fontSize: 14,
  },
  textoOpcaoSelecionado: {
    color: '#0a7ea4',
    fontWeight: '700',
  },
  botao: {
    marginTop: 16,
    backgroundColor: '#0a7ea4',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  botaoDesabilitado: {
    backgroundColor: '#a0c6d3',
  },
  botaoTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  espacoFim: {
    height: 24,
  },
});
