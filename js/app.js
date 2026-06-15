// Network Information Viewer (Web-only)
// Implements a Motu Patlu themed dashboard with mock/system-accessible info

class NetworkInfoViewer {
  constructor() {
    this.cardsEl = document.getElementById('cards')
    this.searchInput = document.getElementById('search')
    this.refreshBtn = document.getElementById('refreshBtn')
    this.exportBtn = document.getElementById('exportBtn')
    this.loadingEl = document.getElementById('loading')
    this.statusEl = document.getElementById('status')
    this.speedEl = document.getElementById('speed')
    this.deviceInfoEl = document.getElementById('deviceInfo')
    this.lastUpdateEl = document.getElementById('lastUpdate')

    this.data = {}

    this.bind()
  }

  // Bind UI events
  bind() {
    this.refreshBtn.addEventListener('click', () => this.refresh())
    this.exportBtn.addEventListener('click', () => this.showExportOptions())
    this.searchInput.addEventListener('input', (e) => this.filterCards(e.target.value))
    document.getElementById('speedTestBtn').addEventListener('click', () => this.runSpeedTest())
  }

  // Initialize the app
  async init() {
    this.showLoading(true)
    await this.refresh()
    this.showLoading(false)
  }

  // Show or hide loading overlay
  showLoading(v){
    this.loadingEl.style.display = v ? 'flex' : 'none'
  }

  // Refresh network information (web-limited)
  async refresh(){
    this.showLoading(true)
    this.lastUpdateEl.textContent = new Date().toLocaleString()
    try{
      const [pub, conn, device] = await Promise.all([
        this.fetchPublicIP(),
        this.checkConnectivity(),
        this.getDeviceInfo()
      ])
      this.data.publicIP = pub || 'Unavailable'
      this.data.online = conn
      this.data.device = device

      // Build a dataset mixing real and simulated values
      this.data.report = {
        hostname: location.hostname || 'localhost',
        localIP: 'Unavailable in browser',
        publicIP: this.data.publicIP,
        macAddress: 'Unavailable in browser',
        interfaces: 'Requires local app',
        defaultGateway: 'Requires local app',
        dnsServers: 'Requires local app',
        subnetMask: 'Requires local app',
        activeConnections: 'Requires local app',
        openPorts: 'Requires local app',
        networkStats: this.getNetworkStats(),
      }

      this.render()
    }catch(err){
      console.error(err)
    }finally{
      this.showLoading(false)
    }
  }

  // Fetch public IP via external service
  async fetchPublicIP(){
    try{
      const res = await fetch('https://api.ipify.org?format=json', {cache:'no-store'})
      if(!res.ok) return null
      const j = await res.json()
      return j.ip
    }catch(e){
      return null
    }
  }

  // Check internet connectivity by requesting a lightweight endpoint
  async checkConnectivity(timeoutMs=3000){
    try{
      const controller = new AbortController()
      const id = setTimeout(()=>controller.abort(), timeoutMs)
      const res = await fetch('https://www.gstatic.com/generate_204', {signal: controller.signal, cache:'no-store'})
      clearTimeout(id)
      return res && (res.status===204 || res.ok)
    }catch(e){
      return false
    }
  }

  // Gather device info available to the browser
  getDeviceInfo(){
    try{
      const nav = navigator
      const conn = nav.connection || {}
      const info = {
        userAgent: nav.userAgent,
        platform: nav.platform,
        language: nav.language,
        effectiveType: conn.effectiveType || 'unknown',
        downlink: conn.downlink || 'unknown'
      }
      return info
    }catch(e){
      return {}
    }
  }

  // Try to provide basic network stats from browser APIs
  getNetworkStats(){
    const conn = navigator.connection || {}
    return {
      effectiveType: conn.effectiveType || 'unknown',
      downlink: conn.downlink || 'unknown',
      rtt: conn.rtt || 'unknown'
    }
  }

  // Render dashboard cards
  render(){
    this.cardsEl.innerHTML = ''
    const r = this.data.report
    const cards = [
      {id:'hostname',title:'Hostname',content:r.hostname},
      {id:'localip',title:'Local IP Address',content:r.localIP},
      {id:'publicip',title:'Public IP Address',content:r.publicIP},
      {id:'mac',title:'MAC Address',content:r.macAddress},
      {id:'interfaces',title:'Network Interfaces',content:r.interfaces},
      {id:'gateway',title:'Default Gateway',content:r.defaultGateway},
      {id:'dns',title:'DNS Servers',content:r.dnsServers},
      {id:'subnet',title:'Subnet Mask',content:r.subnetMask},
      {id:'connections',title:'Active Network Connections',content:r.activeConnections},
      {id:'ports',title:'Open Ports',content:r.openPorts},
      {id:'stats',title:'Network Statistics',content:JSON.stringify(r.networkStats,null,2)}
    ]

    for(const c of cards){
      this.cardsEl.appendChild(this.createCard(c.title,c.content,c.id))
    }

    // Update small panels
    this.statusEl.textContent = this.data.online ? 'Online' : 'Offline'
    this.deviceInfoEl.innerHTML = `<pre>${this.formatObj(this.data.device)}</pre>`
  }

  // Create a card element
  createCard(title,content,id){
    const el = document.createElement('div')
    el.className = 'card'
    el.dataset.id = id
    const h = document.createElement('h3')
    h.textContent = title
    const c = document.createElement('div')
    c.className = 'value'
    c.textContent = typeof content === 'string' ? content : ''
    const pre = document.createElement('pre')
    pre.textContent = typeof content === 'string' && content.length>100 ? content : (typeof content === 'string' && content.includes('{') ? content : '')
    el.appendChild(h)
    if(c.textContent) el.appendChild(c)
    if(pre.textContent) el.appendChild(pre)
    return el
  }

  // Format object for display
  formatObj(obj){
    try{return JSON.stringify(obj,null,2)}catch(e){return String(obj)}
  }

  // Filter visible cards
  filterCards(q){
    const s = q.trim().toLowerCase()
    for(const card of this.cardsEl.children){
      const t = card.textContent.toLowerCase()
      card.style.display = t.includes(s) ? '' : 'none'
    }
  }

  // Show export options (basic selector)
  showExportOptions(){
    const choice = prompt('Export format: json, csv, txt', 'json')
    if(!choice) return
    const fmt = choice.toLowerCase()
    if(fmt==='json') this.exportJSON()
    else if(fmt==='csv') this.exportCSV()
    else this.exportTXT()
  }

  // Export as JSON file
  exportJSON(){
    const data = {generated:new Date().toISOString(),report:this.data.report,device:this.data.device}
    const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'})
    this.downloadBlob(blob,'network-report.json')
  }

  // Export as CSV (simple flattened)
  exportCSV(){
    const r = this.data.report
    const rows = [['key','value']]
    for(const k of Object.keys(r)) rows.push([k, typeof r[k]==='object'?JSON.stringify(r[k]):r[k]])
    const csv = rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n')
    const blob = new Blob([csv],{type:'text/csv'})
    this.downloadBlob(blob,'network-report.csv')
  }

  // Export as TXT
  exportTXT(){
    const txt = `Network Report\nGenerated: ${new Date().toLocaleString()}\n\n` + JSON.stringify(this.data.report,null,2)
    const blob = new Blob([txt],{type:'text/plain'})
    this.downloadBlob(blob,'network-report.txt')
  }

  // Helper to trigger file download
  downloadBlob(blob,filename){
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  // Run a simple client-side speed test by downloading a placeholder image
  async runSpeedTest(){
    const url = 'https://via.placeholder.com/1000x1000.png?text=download'
    const start = performance.now()
    try{
      const res = await fetch(url, {cache:'no-store'})
      const blob = await res.blob()
      const ms = performance.now()-start
      const bytes = blob.size
      const kbps = (bytes*8)/(ms/1000)/1024
      const mbps = kbps/1024
      this.speedEl.textContent = `${mbps.toFixed(2)} Mbps`
    }catch(e){
      this.speedEl.textContent = 'Failed'
    }
  }
}

// Instantiate and run
window.addEventListener('DOMContentLoaded', ()=>{
  const app = new NetworkInfoViewer()
  app.init()
  // Expose for debugging
  window.NIV = app
})
