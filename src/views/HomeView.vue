<template>
  <div class="Home">
    <v-text-field
      v-model="nuevoTituloTarea"
      @click:append="agregarOActualizarTarea"
      @keyup.enter="agregarOActualizarTarea"
      class="pa-3"
      outlined
      :label="tareaAEditarId ? 'Editar tarea' : 'Nueva tarea'"
      :append-icon="tareaAEditarId ? 'mdi-check' : 'mdi-plus'"
      hide-details
      clearable
    ></v-text-field>

    <v-list flat>
      <div 
        v-for="tarea in tareas"
        :key="tarea.id"
      >
        <v-list-item
          @click="TareaHecho(tarea.id)"
          :class="{'green lighten-5':tarea.hecho}"
        >
          <template v-slot>
            <v-list-item-action>
              <v-checkbox
                :input-value="tarea.hecho"
                color="primary"
              ></v-checkbox>
            </v-list-item-action>

            <v-list-item-content>
              <v-list-item-title
                :class="{'text-decoration-line-through':tarea.hecho}"
              >{{ tarea.titulo }}</v-list-item-title>
            </v-list-item-content>

            <v-list-item-action>
              <v-btn
                icon
                @click.stop="iniciarEdicion(tarea.id, tarea.titulo)"
              >
                <v-icon color="blue lighten-1">mdi-pencil</v-icon>
              </v-btn>
            </v-list-item-action>

            <v-list-item-action>
              <v-btn
                icon
                @click.stop="BorrarTarea(tarea.id)"
              >  
                <v-icon color="red lighten-1">mdi-delete</v-icon>
              </v-btn>
            </v-list-item-action>  
          </template>
        </v-list-item>
        <v-divider></v-divider>
      </div>  
    </v-list>
  </div>
</template>

<script>

import { db } from '@/plugins/firebase';

import{
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

export default {
  name: 'Home',
  data() {
    return{
      nuevoTituloTarea: '',
      tareaAEditarId: null,
      tareas: [] 
    }
  },
  mounted() {
    this.obtenerTareas();
  },
  methods:{
    // 1. OBTENER / LEER TAREAS (READ)
    async obtenerTareas() {
      try {
        const q = query(collection(db, 'tareas'), orderBy('creadoEn', 'desc'));
        
        onSnapshot(q, (querySnapshot) => {
          const tareasTemp = [];
          querySnapshot.forEach((doc) => {
            tareasTemp.push({
              id: doc.id,
              titulo: doc.data().titulo,
              hecho: doc.data().hecho,
            });
          });
          this.tareas = tareasTemp; 
        });
      } catch (error) {
        console.error("Error al obtener tareas: ", error);
      }
    },

    // 2. LÓGICA PRINCIPAL (CREATE/UPDATE)
    // El método ahora es ASYNC para esperar a que Firestore termine.
    async agregarOActualizarTarea(){
      const titulo = this.nuevoTituloTarea.trim();

      // 1. Validación
      if (!titulo) {
        // Limpia el formulario y sale si el campo está vacío.
        this.nuevoTituloTarea = '';
        this.tareaAEditarId = null;
        return;
      }

      try {
        // 2. Ejecución Asíncrona (AWAIT pausa la ejecución aquí)
        if (this.tareaAEditarId) {
          // MODO EDICIÓN
          await this.actualizarTarea(this.tareaAEditarId, titulo); 
        } else {
          // MODO AGREGAR
          await this.agregarTarea(titulo);
        }
      } catch (error) {
          console.error("Error al procesar la tarea: ", error);
      }
      
      // 3. LIMPIEZA: Se ejecuta una vez que el 'await' anterior ha finalizado con éxito.
      this.nuevoTituloTarea = ''; // <-- ¡Esta línea limpia el campo!
      this.tareaAEditarId = null; // Quitar modo de edición
    },

    // 2.1 CREAR TAREA (CREATE)
    async agregarTarea(titulo){
      try {
        const nTarea = {
          titulo: titulo,
          hecho: false, 
          creadoEn: serverTimestamp() 
        }
        await addDoc(collection(db, 'tareas'), nTarea);
      } catch (error) {
        throw new Error("Error al agregar tarea: " + error.message); 
      }
    },

    // 2.2 INICIAR EDICIÓN
    iniciarEdicion(id, titulo){
      this.tareaAEditarId = id;
      this.nuevoTituloTarea = titulo; 
    },

    // 2.3 ACTUALIZAR TAREA (UPDATE) - Actualiza el título
    async actualizarTarea(id, nuevoTitulo){
      try {
        const docRef = doc(db, 'tareas', id); 
        await updateDoc(docRef, {
          titulo: nuevoTitulo 
        });
      } catch (error) {
        throw new Error("Error al actualizar tarea: " + error.message); 
      }
    },

    // 3. CAMBIAR ESTADO 'HECHO' (UPDATE)
    async TareaHecho(id){
      try {
        const tarea = this.tareas.find(t => t.id === id); 
        
        if (tarea) {
          const docRef = doc(db, 'tareas', id);
          
          await updateDoc(docRef, {
            hecho: !tarea.hecho 
          });
        }
      } catch (error) {
        console.error("Error al actualizar 'hecho': ", error);
      }
    },
    
    // 4. BORRAR TAREA (DELETE)
    async BorrarTarea(id){
      if(confirm("¿Deseas eliminar el registro?")) {
        try {
          const docRef = doc(db, 'tareas', id);
          await deleteDoc(docRef); 
        } catch (error) {
          console.error("Error al borrar tarea: ", error);
        }
      }
    }
  } 
}
</script>