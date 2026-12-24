cat probe?.txt | awk '{k=$2$3; if(k==pk && $1-pt<0.2){n++;if($5>m)m=$5} else {if(NR>1)print l" max"m" x"n; n=1;m=$5} pk=k;pt=$1;l=$0} END{print l" max"m" x"n}'
