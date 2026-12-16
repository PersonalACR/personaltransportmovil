import { useState, useEffect, useCallback, useRef } from 'react';
import { View, ScrollView, Text, TextInput, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { GetUnits, refuelUnit } from "../DataAccess/DataAccess";
import ModalPoup from "../components/ModalPoup";
import _ from 'lodash';

const PAGE_SIZE = 10;

const LoadFuel = () => {
  const isSelecting = useRef(false);
  const [unidad, setUnidad] = useState(null);
  const [litros, setLitros] = useState('');
  const [cost, setCost] = useState('');
  const [search, setSearch] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [imageMessage, setImageMessage] = useState();
  const [message, setMessage] = useState("");
  
  const [unidades, setUnidades] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(false);
  const [tieneMas, setTieneMas] = useState(true);

  const cargarUnidades = async (page, search, isNewSearch) => {
    if (cargando || !tieneMas) return;

    setCargando(true);

    var unitsData = await GetUnits(page, search)

    if (page >= unitsData.totalRegisters/10) {
      setTieneMas(false);
    } else 
    {
      setTieneMas(true);
    }

    if (isNewSearch) {
        setUnidad(null);
        setUnidades(unitsData.listUnits);
        setPagina(1);
    } else {
        setUnidades(prev => [...prev, ...unitsData.listUnits]);
    }
    
    setCargando(false);
   
  };

  useEffect(() => {
    cargarUnidades(1);
  }, []);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setIsVisible(false);
    }, 2000);
    return () => clearTimeout(timerId);
  }, [isVisible]); 

  const handleLoadMore = () => {
    if (!cargando && tieneMas) {
      const siguientePagina = pagina + 1;
      setPagina(siguientePagina);
      cargarUnidades(siguientePagina, search);
    }
  };

  const handlerSearch = useCallback(
    _.debounce((text) => {
      setSearch(text);
      setPagina(1);
      cargarUnidades(1, text, true);
    }, 500),
    []
  );

  const handleChangeCost = (text) => {
  const formattedText = text.replace(',', '.');

  if (formattedText === '' || /^\d*\.?\d{0,2}$/.test(formattedText)) {
    setCost(formattedText);
  }
};

  return (
    <ScrollView style={styles.container}>
      <ModalPoup
        isVisible={isVisible}
        setIsVisible={setIsVisible}
        message={message}
        imageMessage={imageMessage}
      />
      <Text style={styles.title}>Carga de combustible</Text>
      <Text style={styles.label}>Seleccionar Unidad</Text>
      <Dropdown
        autoScroll={false}
        style={styles.dropdown}
        data={unidades}
        search
        labelField="nombre"
        valueField="unitID"
        placeholder="Buscar unidad..."
        value={unidad}
        onChange={item =>{ 
          isSelecting.current = true;
          setUnidad(item);
          setTimeout(() => {
            isSelecting.current = false;
          }, 500); 
        }}
        onChangeText={(text)=>{
          if(!isSelecting.current){
              handlerSearch(text);
            }
        }}
        disableSearchIcon={false}
        flatListProps={{
          onEndReachedThreshold: 0.1,
          onEndReached: () => { 
            if(!cargando || !isSelecting.current){handleLoadMore();} 
            
           },
          ListFooterComponent: cargando ? (
            <ActivityIndicator size="small" color="#007AFF" style={{ marginVertical: 10 }} />
          ) : null,
        }}
      />

      <Text style={styles.label}>Litros de Combustible</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={litros}
        onChangeText={(val) => setLitros(val.replace(/[^0-9]/g, ''))}
      />

      <Text style={styles.label}>Costo Total($)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={cost}
        onChangeText={(val) => handleChangeCost(val)}
      />

      <TouchableOpacity 
        style={[styles.button, (unidad == null || litros == '' || cost == '') && { backgroundColor: '#ccc' }]} 
        activeOpacity={(unidad !== null & litros !== '' & cost !== '') ? 0 : 1}
        onPress={async () => {
          if(unidad !== null & litros !== '' & cost !== '') {
            const requestData = {
              dateCharge: new Date().toISOString(),
              totalCharge: litros,
              totalPriceCharge: cost,
              unitID: unidad.unitID
            }

            var response = await refuelUnit(requestData);
            if(response.status) {
              setMessage(`Se registraron ${litros} litros para la Unidad: ${unidad.nombre}`);
              setImageMessage(require("../assets/success.png"));
            } else {
              setMessage(resp.info);
              setImageMessage(require("../assets/error.png"));
            }
            setIsVisible(true);
            setUnidad(null);
            setCost('');
            setLitros('');
            
          }
        }}
      >
        <Text style={styles.buttonText}>Registrar Carga</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginTop: 30, marginBottom: 60, textAlign: "center" },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  dropdown: { height: 50, borderColor: '#ccc', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, marginBottom: 20 },
  input: { height: 50, borderColor: '#ccc', borderWidth: 1, borderRadius: 8, paddingHorizontal: 15, marginBottom: 30 },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});

export default LoadFuel;
