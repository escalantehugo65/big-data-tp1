import fs from "node:fs/promises"

async function extraer() {
    const content = await fs.readFile(
        "./envios/envios.json",
    )
    const json = JSON.parse(content)
    return json
}

function validar(data){
    const validos = []
    const erroneos = []

    const estados_permitidos = ["Cancelado","En tránsito","Entregado","Preparando"]

    let id_envio_anterior = 0

    for(let envio of data){

        let existe = false

        if(!envio.cliente){
            erroneos.push(envio)
            continue
        }

        if (!envio.peso_kg || envio.peso_kg < 0) {
            erroneos.push(envio)
            continue
        }

        if (typeof envio.costo != "number" || envio.costo < 0) {
            erroneos.push(envio)
            continue
        }

        if (!estados_permitidos.includes(envio.estado.trim())) {
            erroneos.push(envio)
            continue
        }

        if(!envio.ciudad_origen || !envio.ciudad_destino){
            erroneos.push(envio)
            continue
        }

        validos.forEach(envio_v =>{
            if(envio.id === envio_v.id){
                existe = true
                
            }
        })

        if (existe) {
            erroneos.push(envio)
            continue
        }

        validos.push(envio)

    }

    return {validos,erroneos}
}

function transformar(data){
    const transformados = []
    data.forEach(envio =>{
        envio.ciudad_origen = envio.ciudad_origen.toUpperCase().trim()
        envio.ciudad_destino = envio.ciudad_destino.toUpperCase().trim()
        envio.estado = envio.estado.toUpperCase().trim()
        envio.tipo_envio = envio.tipo_envio.toUpperCase().trim()
        envio.cliente = envio.cliente.toUpperCase().trim()

        transformados.push(envio)
    })

    return transformados
}

async function cargar(validos,errores){
    const cont_validos = JSON.stringify(validos,null,2)

    await fs.writeFile("./envios_validos.json",cont_validos,"utf-8")

    const cont_errores = JSON.stringify(errores,null,2)

    await fs.writeFile("./envios_errores.json",cont_errores,"utf-8")


}

async function main() {
    try {
        const data = await extraer()
        const resultados = validar(data)
        const transformados = transformar(resultados.validos)
        await cargar(resultados.validos,resultados.erroneos)

        console.log(`total: ${data.length}`);
        console.log(`validos: ${resultados.validos.length}`);
        console.log(`errores: ${resultados.erroneos.length}`);
    } catch (error) {
        console.log(`Ocurrio un error ${error}`)
    }
    
    
    
    
}

main()