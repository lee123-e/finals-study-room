// Generated numerical variants for marked computer network calculation topics.
(function(g) {
  'use strict';
  const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
  const fmt = x => Number(x.toPrecision(8)).toString();
  const bitxor = (bits, gen) => {
    const rem=bits.split('').map(Number), p=gen.split('').map(Number);
    for(let i=0;i<=rem.length-p.length;i++) if(rem[i]) {
      for(let j=0;j<p.length;j++) rem[i+j]^=p[j];
    }
    return rem.slice(-(p.length-1)).join('');
  };
  const rubric=(text,points)=>({text,points});
  function subroute() {
    const third=rnd(16,90), k=rnd(5,15), s=Math.ceil(Math.log2(k)), pr=24+s;
    const block=2**(8-s), host=rnd(10,238), start=Math.floor(host/block)*block, end=start+block-1;
    const base='192.168.'+third;
    const routes=[{p:24,a:0,b:255,hop:'R1'},{p:26,a:64,b:127,hop:'R2'},{p:28,a:96,b:111,hop:'R3'}];
    const targets=[rnd(96,111),rnd(112,127),rnd(128,254)];
    const rules = routes.map(r=>base+'.'+r.a+'/'+r.p+' → '+r.hop).concat('0.0.0.0/0 → R4（默认）');
    const stem = '某实验中心有 IPv4 地址块 '+base+'.0/24，需要等长划分至少 '+k+' 个普通子网，明确允许全0及全1子网号。\n（1）求最少借用位数、新前缀、点分十进制掩码、子网总数与各子网可用主机数。（5分）\n（2）求 '+base+'.'+host+' 属于的新子网的网络地址、广播地址、完整可用主机地址范围，并说明依据。（4分）\n（3）路由表：\n'+rules.join('\n')+'\n请确定下列目的 IP 地址的下一跳及最长匹配前缀（6分）：\n'+targets.map(x=>base+'.'+x).concat('192.168.'+(third+1)+'.8').join('；')+'。';
    const rub = [
      rubric('借 '+s+' 位（2^'+(s-1)+' < '+k+' ≤ 2^'+s+'），新前缀 /'+pr+'；掩码 255.255.255.'+(256-block)+'；共有 '+2**s+' 个子网；每个子网 '+(block-2)+' 个可用主机。每项1分。',5),
      rubric('网络地址 '+base+'.'+start+'；广播地址 '+base+'.'+end+'；可用范围 '+base+'.'+(start+1)+'～'+base+'.'+(end-1)+'；按掩码进行与运算得到网络地址、主机位全1得广播。每项1分。',4)
    ];
    for(const x of targets) {
      const r=routes.filter(y=>y.a<=x&&x<=y.b).sort((a,b)=>b.p-a.p)[0];
      rub.push(rubric(base+'.'+x+' → '+r.hop+'，最长前缀 '+base+'.'+r.a+'/'+r.p+'。',1.5));
    }
    rub.push(rubric('192.168.'+(third+1)+'.8 → R4，默认前缀 0.0.0.0/0。',1.5));
    return {id:'n-var-sub-'+third+'-'+k+'-'+host+'-'+targets.join('-'),chapter:5,type:'comprehensive',stem,rubric:rub,explanation:rub.map(x=>x.text).join('\n'),source:'教材 P194–195 计算1、3，§5.4–5.5；新讲义 P12–13',topic:'子网划分与最长前缀',difficulty:'综合'};
  }
  function shannonCRC() {
    const w=[100,125,150,200,250,300][rnd(0,5)], bits=rnd(3,6), snr=2**bits-1, n=rnd(5,20)*100, cap=w*bits, ms=n*8/cap;
    const msg='1'+Array.from({length:rnd(4,7)},()=>String(rnd(0,1))).join('');
    const gen=['1011','1101','10011','11001'][rnd(0,3)], r=gen.length-1, padded=msg+'0'.repeat(r), fcs=bitxor(padded,gen), code=msg+fcs, flip=code.slice(0,-1)+String(1-Number(code.at(-1))), rem=bitxor(flip,gen);
    const third=rnd(10,220), base='198.18.'+third;
    const routes=[{p:24,a:0,b:255,hop:'R1'},{p:26,a:64,b:127,hop:'R2'},{p:28,a:80,b:95,hop:'R3'},{p:29,a:88,b:95,hop:'R4'}];
    const targets=[rnd(88,95),rnd(96,127),rnd(128,254)];
    const rules=routes.map(r=>base+'.'+r.a+'/'+r.p+' → '+r.hop).concat('0.0.0.0/0 → R5（默认）');
    const stem='实验室通过有噪信道传输数据，并利用 CRC 检测帧差错。\n（1）信道带宽 '+w+' kHz、线性信噪比 S/N='+snr+'。求香农理论容量（kbit/s）与在此速率下发送 '+n+' B 数据的最短发送时延（ms）。（5分）\n（2）数据 '+msg+'、生成比特串 '+gen+'。求 FCS 和发送码字；若码字末位翻转，求接收检验余数。（4分）\n（3）路由表：\n'+rules.join('\n')+'\n确定下列目的地址的下一跳及最长匹配前缀（6分）：\n'+targets.map(x=>base+'.'+x).concat('203.0.113.8').join('；')+'。';
    const rub=[
      rubric('C=Wlog₂(1+S/N)='+w+'×log₂('+(snr+1)+')='+cap+' kbit/s（3分）；L='+n*8+' bit，T=L/C='+fmt(ms)+' ms（2分，合理舍入可）。',5),
      rubric('补'+r+'个0得'+padded+'，以'+gen+'做模2除法（1分）；FCS='+fcs+'（1分），发送码字'+code+'（1分），末位翻转后为'+flip+'，余数'+rem+'（非0，检出，1分）。',4)
    ];
    for(const x of targets){
      const rt=routes.filter(y=>y.a<=x&&x<=y.b).sort((a,b)=>b.p-a.p)[0];
      rub.push(rubric(base+'.'+x+' → '+rt.hop+'，最长前缀 '+base+'.'+rt.a+'/'+rt.p+'。',1.5));
    }
    rub.push(rubric('203.0.113.8 → R5，默认前缀 0.0.0.0/0。',1.5));
    return {id:'n-var-sc-'+w+'-'+snr+'-'+n+'-'+msg+'-'+gen+'-'+third+'-'+targets.join('-'),chapter:7,type:'comprehensive',stem,rubric:rub,explanation:rub.map(x=>x.text).join('\n'),source:'第7章香农公式（老师强调）；第6章 P228–229 计算1、2；第5章 P194–195 计算3；新讲义 P18、15、13',topic:'香农公式、CRC与最长前缀',difficulty:'综合'};
  }
  // Pass 'subnet' or 'shannon' for specific practice; omitted randomly selects appropriate template.
  g.makeNetworkVariant= kind => kind==='subnet'?subroute():kind==='shannon'?shannonCRC():Math.random()<.5?subroute():shannonCRC();
}(typeof window!=='undefined'?window:globalThis));
